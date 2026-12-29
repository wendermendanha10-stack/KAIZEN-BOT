'use strict';
/**
 * VERIFICADO GLOBAL — cartão fake (visual) em TODAS as mensagens do bot.
 * Ativado por: verificado-global on/off (e pelo comando verificado).
 * A injeção acontece num único ponto: o wrapper de sock.sendMessage em
 * sistema/conexao.js, que cobre texto, menu com botões, figurinha, áudio,
 * imagem, vídeo e documento — sem tocar em cada comando.
 * Por grupo: o override por grupo continua valendo quando definido.
 * Persiste em config/verificado.json (sobrevive a reinicialização).
 *
 * Como o cartão aparece em cada tipo (sem corromper o payload):
 *  - texto: prefixa o selo no próprio texto;
 *  - interactive (botões): prefixa no body (botões/imagem intactos);
 *  - list: prefixa no body da lista;
 *  - imagem/vídeo/documento com caption: prefixa no caption;
 *  - sticker/áudio puros (sem texto possível): quoted fake estilo status
 *    (técnica do anexo do usuário) — o cartão aparece como citação acima
 *    da mídia, sem alterar o objeto da mídia. Se a mensagem já tem quoted
 *    (ex.: sticker respondendo a alguém), o quoted original é PRESERVADO
 *    e o selo vai como mensagem de texto separada logo antes.
 *  - react/delete/forward: nunca tocados.
 * Nunca muta o objeto original do comando (retorna cópia).
 */
const { LojaJson } = require('./database');
const loja = new LojaJson('config/verificado.json', { enabled: false, porGrupo: {} });
const META_AI_JID = '13135550002@s.whatsapp.net';
function ligado(grupoJid) {
  if (grupoJid && loja.dados.porGrupo && loja.dados.porGrupo[grupoJid] != null) return Boolean(loja.dados.porGrupo[grupoJid]);
  return Boolean(loja.dados.enabled);
}
function definir(valor, grupoJid) {
  if (grupoJid) { loja.dados.porGrupo = loja.dados.porGrupo || {}; loja.dados.porGrupo[grupoJid] = valor; }
  else loja.dados.enabled = valor;
  loja.salvar();
}
function selo(pushname, grupoJid) {
  if (!ligado(grupoJid)) return null;
  return `『 改 善 』 K A I Z E N ✓\n𖦹 ${pushname || 'Kaizen Bot'} ✓ Verificado`;
}
// Quoted fake (estilo "respondendo a um status do WhatsApp") com o cartão.
// É assim que o selo aparece sobre figurinha/áudio, que não aceitam texto.
function quotedFake(pushname, grupoJid) {
  const s = selo(pushname, grupoJid);
  if (!s) return null;
  return {
    key: { fromMe: false, participant: META_AI_JID, remoteJid: 'status@broadcast' },
    pushName: 'WhatsApp',
    message: { conversation: s }
  };
}
function ehMidiaSemTexto(content) {
  return Boolean(content && (content.sticker || content.audio || content.ptt));
}
// Aplica o cartão ao conteúdo. Retorna NOVO objeto (não muta o original).
// Para sticker/áudio puros retorna o conteúdo intacto: quem chama usa
// quotedFake() nas options (ver aplicarEmEnvio).
function aplicarSelo(content, pushname, grupoJid) {
  if (!content || typeof content !== 'object') return content;
  const s = selo(pushname, grupoJid);
  if (!s) return content;
  if (content.forward || content.react || content.delete) return content;
  if (typeof content.text === 'string' && content.text && !content.text.includes('✓ Verificado')) {
    return { ...content, text: `${s}\n\n${content.text}` };
  }
  if (content.interactive && typeof content.interactive.body === 'string') {
    if (content.interactive.body.includes('✓ Verificado')) return content;
    return { ...content, interactive: { ...content.interactive, body: `${s}\n\n${content.interactive.body}` } };
  }
  if (content.list && typeof content.list.body === 'string') {
    if (content.list.body.includes('✓ Verificado')) return content;
    return { ...content, list: { ...content.list, body: `${s}\n\n${content.list.body}` } };
  }
  if (typeof content.caption === 'string' && content.caption && !content.caption.includes('✓ Verificado')) {
    return { ...content, caption: `${s}\n\n${content.caption}` };
  }
  return content;
}
// Ponto único usado pelo wrapper de sendMessage em conexao.js:
// decide conteúdo + options finais (inclui quoted fake p/ sticker/áudio).
// `enviarTextoAntes` (callback opcional) é chamado quando já existe quoted
// e o cartão precisa ir como texto separado antes da mídia.
async function aplicarEmEnvio(jid, content, options, pushname, enviarTextoAntes) {
  const grupoJid = jid && String(jid).endsWith('@g.us') ? jid : null;
  if (!ligado(grupoJid)) return { content, options };
  if (!content || typeof content !== 'object') return { content, options };
  if (content.forward || content.react || content.delete) return { content, options };
  if (jid === 'status@broadcast') return { content, options };
  const novo = aplicarSelo(content, pushname, grupoJid);
  if (novo !== content) return { content: novo, options };
  // sticker/áudio puros (ou mídia sem caption): cartão via quoted fake,
  // sem tocar no payload da mídia.
  if (ehMidiaSemTexto(content) || content.image || content.video || content.document) {
    const opts = { ...(options || {}) };
    if (opts.quoted) {
      // Já responde a alguém: preserva a citação e manda o cartão antes.
      if (typeof enviarTextoAntes === 'function') {
        try { await enviarTextoAntes(jid, { text: selo(pushname, grupoJid) }); } catch {}
      }
      return { content, options };
    }
    opts.quoted = quotedFake(pushname, grupoJid);
    return { content, options: opts };
  }
  return { content, options };
}
module.exports = { ligado, definir, selo, aplicarSelo, aplicarEmEnvio, quotedFake, ehMidiaSemTexto, META_AI_JID, _loja: loja };
