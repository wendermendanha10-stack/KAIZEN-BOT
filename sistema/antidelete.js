'use strict';
/**
 * ANTIDELETE (privacy-aware) — recupera SOMENTE o que já está em cache.
 * - Liga/desliga por grupo: .antidelete on/off (grupoCfg.antidelete).
 * - Cache em memória com limite de itens/bytes e TTL curto; nada é
 *   persistido em disco (mídia antiga não fica guardada no servidor).
 * - Mensagens efêmeras/view-once NUNCA entram no cache nem são republicadas.
 * - Só republica quando o autor da exclusão é o próprio autor original
 *   (protocolMessage.participant == autor). Se um admin apagou a mensagem
 *   de outra pessoa, a decisão de moderação é respeitada: NÃO republica,
 *   apenas registra em log local. Nunca afirma quem apagou sem evidência:
 *   o participant do protocolMessage é a única fonte usada.
 * - Mídia é baixada na hora da mensagem original (downloadMediaMessage)
 *   apenas se o buffer for pequeno (<= 2 MB); acima disso guarda só texto.
 */
const ident = require('./identidade');
const permissoes = require('./permissoes');

const MAX_ITENS = 200;
const MAX_BYTES_ITEM = 2 * 1024 * 1024;
const TTL_MS = 30 * 60 * 1000;
const cache = new Map(); // chave grupo|id -> {autor, tipo, texto, buffer, mimetype, fileName, em}

function ligado(gid) {
  try { return Boolean(permissoes.grupoCfg(gid).antidelete); } catch { return false; }
}
function ehEphemeraOuViewOnce(m) {
  return Boolean(m.ephemeralMessage || m.viewOnceMessage || m.viewOnceMessageV2);
}
function tipoEConteudo(m) {
  if (m.conversation) return { tipo: 'Texto', texto: m.conversation };
  if (m.extendedTextMessage?.text) return { tipo: 'Texto', texto: m.extendedTextMessage.text };
  if (m.imageMessage) return { tipo: 'Imagem', texto: m.imageMessage.caption || '', mimetype: m.imageMessage.mimetype };
  if (m.videoMessage) return { tipo: 'Vídeo', texto: m.videoMessage.caption || '', mimetype: m.videoMessage.mimetype };
  if (m.audioMessage) return { tipo: 'Áudio', texto: '', mimetype: m.audioMessage.mimetype || 'audio/ogg; codecs=opus', ptt: Boolean(m.audioMessage.ptt), seconds: m.audioMessage.seconds };
  if (m.stickerMessage) return { tipo: 'Figurinha', texto: '', mimetype: 'image/webp' };
  if (m.documentMessage) return { tipo: 'Documento', texto: m.documentMessage.caption || '', mimetype: m.documentMessage.mimetype, fileName: m.documentMessage.fileName };
  if (m.locationMessage) return { tipo: 'Localização', texto: `${m.locationMessage.degreesLatitude},${m.locationMessage.degreesLongitude}` };
  return null;
}
async function guardar(sock, msg, identidade) {
  try {
    const key = msg.key || {};
    const gid = key.remoteJid;
    if (!gid || !ident.ehGrupo(gid) || !ligado(gid)) return;
    if (key.fromMe || !key.id) return;
    const m = msg.message || {};
    if (ehEphemeraOuViewOnce(m)) return;
    if (m.protocolMessage || m.reactionMessage) return;
    const info = tipoEConteudo(m);
    if (!info) return;
    let buffer = null;
    if (['Imagem', 'Vídeo', 'Áudio', 'Figurinha', 'Documento'].includes(info.tipo)) {
      try {
        const { baixarBuffer } = require('./midia');
        const b = await baixarBuffer(sock, msg).catch(() => null);
        if (b && b.length && b.length <= MAX_BYTES_ITEM) buffer = b;
      } catch {}
    }
    const chave = gid + '|' + key.id;
    cache.set(chave, {
      autor: identidade?.pnJid || identidade?.lidJid || identidade?.jid || key.participant || null,
      tipo: info.tipo, texto: info.texto || '', buffer,
      mimetype: info.mimetype, fileName: info.fileName, ptt: info.ptt,
      em: Date.now()
    });
    while (cache.size > MAX_ITENS) cache.delete(cache.keys().next().value);
  } catch {}
}
function buscar(gid, id) {
  const item = cache.get(gid + '|' + id);
  if (!item) return null;
  if (Date.now() - item.em > TTL_MS) { cache.delete(gid + '|' + id); return null; }
  return item;
}
function limparExpirados() {
  const agora = Date.now();
  for (const [k, v] of cache) { if (agora - v.em > TTL_MS) cache.delete(k); }
}
async function tratarRevogacao(sock, msg) {
  try {
    const proto = msg.message?.protocolMessage;
    if (!proto || proto.type !== 'REVOKE') return false;
    const gid = msg.key.remoteJid;
    if (!gid || !ident.ehGrupo(gid) || !ligado(gid)) return false;
    const idOriginal = proto.key?.id;
    if (!idOriginal) return false;
    const item = buscar(gid, idOriginal);
    if (!item) return false;
    const autorOriginal = item.autor;
    const autorDelete = msg.key.participant || msg.key.participantPn || null;
    const mesmoAutor = Boolean(autorOriginal && autorDelete && ident.mesmoUsuario(autorOriginal, autorDelete));
    const logger = require('./logger');
    if (!mesmoAutor) {
      // Admin apagou mensagem de terceiro (ou autoria nao comprovada):
      // respeita a moderacao e NAO republica o conteudo.
      logger.gravar('INFO', 'ANTIDELETE: exclusao de terceiro respeitada (nao republicado)', [`Grupo: ${gid}`, `Tipo: ${item.tipo}`]);
      return true;
    }
    cache.delete(gid + '|' + idOriginal);
    const cab = `『 改 善 』 K A I Z E N\n\n𖦹 ANTIDELETE\n\nMensagem apagada pelo próprio autor (tipo: ${item.tipo}).\n`;
    const conteudo = { text: cab + (item.texto ? '\n' + item.texto : ''), mentions: autorOriginal ? [autorOriginal] : undefined };
    if (item.buffer) {
      if (item.tipo === 'Imagem') await sock.sendMessage(gid, { image: item.buffer, caption: cab + (item.texto || ''), mentions: conteudo.mentions });
      else if (item.tipo === 'Vídeo') await sock.sendMessage(gid, { video: item.buffer, caption: cab + (item.texto || ''), mentions: conteudo.mentions });
      else if (item.tipo === 'Áudio') await sock.sendMessage(gid, { audio: item.buffer, mimetype: item.mimetype || 'audio/ogg; codecs=opus', ptt: Boolean(item.ptt), mentions: conteudo.mentions });
      else if (item.tipo === 'Figurinha') await sock.sendMessage(gid, { sticker: item.buffer });
      else if (item.tipo === 'Documento') await sock.sendMessage(gid, { document: item.buffer, fileName: item.fileName || 'documento', mimetype: item.mimetype, caption: cab + (item.texto || ''), mentions: conteudo.mentions });
      else await sock.sendMessage(gid, conteudo);
    } else if (item.tipo === 'Texto' || item.tipo === 'Localização') {
      await sock.sendMessage(gid, conteudo);
    } else {
      await sock.sendMessage(gid, { text: cab + '\nA mídia não estava em cache (expirada ou maior que o limite) e não pôde ser recuperada.', mentions: conteudo.mentions });
    }
    return true;
  } catch { return false; }
}
module.exports = { ligado, guardar, buscar, tratarRevogacao, limparExpirados, _cache: cache, MAX_ITENS, MAX_BYTES_ITEM, TTL_MS };
