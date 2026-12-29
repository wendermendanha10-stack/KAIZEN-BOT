'use strict';
const fs = require('fs');
const path = require('path');

const DIR_MENU = path.join(__dirname, '..', 'assets', 'menus');
const ARQ_CUSTOM = path.join(DIR_MENU, 'menu.jpg');
const ARQ_OFICIAL = path.join(DIR_MENU, 'menu-oficial.jpg');
const URL_OFICIAL = 'https://files.catbox.moe/hqdq8i.jpg';

function lerConfig() {
  try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8')); } catch { return {}; }
}
function uptimeStr(start = global.__kaizenStart || Date.now()) {
  const s = Math.floor((Date.now() - start) / 1000);
  const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
  return [d ? `${d}d` : '', h ? `${h}h` : '', m ? `${m}m` : '', `${sec}s`].filter(Boolean).join(' ');
}
// Cabecalho do menu inicial (pedido do dono): titulo + Creator/System/
// Version/Condition/Runtime/Command e MAIS NADA — sem "SYSTEM HAS BEEN
// INITIALIZED" e sem a frase de rodape; abaixo vai so a selecao/botoes.
function cabecalho(opts = {}) {
  const cfg = lerConfig();
  const total = opts.totalCommands != null ? opts.totalCommands : (global.__kaizenTotalCommands || 0);
  const cond = opts.condition || (global.__kaizenSock ? 'Online' : 'Starting');
  return [
    '『 改 善 』 K A I Z E N',
    '',
    `𖦹 Creator   : ${cfg.creator || 'Wender Dev'}`,
    `𖦹 System    : ${cfg.system || 'Kaizen Bot'}`,
    `𖦹 Version   : ${cfg.version || '1.0.0'}`,
    `𖦹 Condition : ${cond}`,
    `𖦹 Runtime   : ${uptimeStr(opts.start)}`,
    `𖦹 Command   : [ ${opts.command != null ? opts.command : total} ]`
  ].join('\n');
}
function rodape() { return '\n\n『 改 善 』\n改善は無限。'; }
// Cartao SIMPLES para respostas comuns (erros, avisos, confirmacoes, downloads,
// brincadeiras): NUNCA inclui o cabecalho completo do menu principal.
function cartao(titulo, linhas = [], opts = {}) {
  const corpo = (linhas || []).map(l => String(l).startsWith('𖦹') ? l : `𖦹 ${l}`);
  return ['『 改 善 』 K A I Z E N', '', `「 ${titulo} 」`, '', ...corpo, rodape()].join('\n');
}
function erro(msg) { return cartao('ERROR', [String(msg)]); }
function sucesso(titulo, linhas = []) { return cartao(titulo, linhas); }
function listarNumerado(itens) { return itens.map((t, i) => `𖦹 ${String(i + 1).padStart(2, '0')}. ${t}`); }

// ---- Imagem oficial do menu (local, com fallback) ----
// Prioridade: menu.jpg customizado pelo dono (.fotomenu) -> menu-oficial.jpg
// embarcado no ZIP -> URL oficial (ultimo recurso, so em runtime).
function bufferImagemMenu() {
  for (const p of [ARQ_CUSTOM, ARQ_OFICIAL]) {
    try {
      const b = fs.readFileSync(p);
      if (b && b.length > 1000) return b;
    } catch {}
  }
  return null;
}
async function bufferImagemMenuAsync() {
  const local = bufferImagemMenu();
  if (local) return local;
  try {
    const ax = require('axios');
    const r = await ax.get(URL_OFICIAL, { responseType: 'arraybuffer', timeout: 15000 });
    const b = Buffer.from(r.data);
    if (b.length > 1000) {
      try { fs.mkdirSync(DIR_MENU, { recursive: true }); fs.writeFileSync(ARQ_OFICIAL, b); } catch {}
      return b;
    }
  } catch {}
  return null;
}
function caminhoImagemMenu() {
  try { if (fs.existsSync(ARQ_CUSTOM) && fs.statSync(ARQ_CUSTOM).size > 1000) return ARQ_CUSTOM; } catch {}
  try { if (fs.existsSync(ARQ_OFICIAL)) return ARQ_OFICIAL; } catch {}
  return null;
}

// ---- Botoes interativos (Baileys 7.3.1: interactive + nativeFlow quick_reply) ----
// CAUSA RAIZ da mensagem "versão incompatível" (auditado no payload real):
// enviar {image, caption, replyButtons} faz o generateWAMessageContent montar
// APENAS o interactiveMessage e IGNORAR image/caption; como o replyButtons não
// tinha body, o interactive saía sem texto e sem mídia — payload que o
// WhatsApp não renderiza. Forma correta e documentada da v7:
//   { interactive: { body, header?: {image}, nativeFlow: { buttons: [{type:'quick_reply',id,text}] } } }
// O clique volta como templateButtonReplyMessage/buttonsResponseMessage/
// interactiveResponseMessage com o mesmo id. Fallback: texto numerado.
function opcoesBotoes(buttons) {
  // Mantido p/ compatibilidade de leitura/testes: quick replies da v7.
  return {
    replyButtons: {
      buttons: (buttons || []).slice(0, 3).map((b, i) => ({ id: String(b.id || String(i)), text: String(b.text || `Opção ${i + 1}`).slice(0, 20) }))
    }
  };
}
function conteudoInterativo(texto, buttons, imagem) {
  const botoes = (buttons || []).slice(0, 10).map((b, i) => ({
    type: 'quick_reply', id: String(b.id || String(i)), text: String(b.text || `Opção ${i + 1}`).slice(0, 20)
  }));
  const interativo = {
    body: String(texto || ''),
    nativeFlow: { buttons: botoes }
  };
  if (imagem) interativo.header = { image: imagem };
  return { interactive: interativo };
}
async function enviarComBotoes(sock, jid, texto, buttons, opts = {}) {
  const botoes = (buttons || []).slice(0, 10);
  const imagem = opts.imagem !== false ? await bufferImagemMenuAsync().catch(() => null) : null;
  const corpo = String(texto || '');
  try {
    await sock.sendMessage(jid, conteudoInterativo(corpo, botoes, imagem));
    return true;
  } catch {
    try {
      const lista = botoes.map((b, i) => `[${i + 1}] ${b.text}`).join('\n');
      await sock.sendMessage(jid, { text: `${corpo}\n\n${lista}\n\nResponda com o número ou o nome do botão.` });
      return true;
    } catch { return false; }
  }
}
// Extrai o id/texto de um clique de botao (Baileys 7 + legado + texto puro).
function respostaBotao(msg) {
  const m = (msg && msg.message) || {};
  const tbr = m.templateButtonReplyMessage;
  if (tbr) return { id: String(tbr.selectedId || ''), text: String(tbr.selectedDisplayText || '') };
  const br = m.buttonsResponseMessage;
  if (br) return { id: String(br.selectedButtonId || ''), text: String(br.selectedDisplayText || '') };
  const irm = m.interactiveResponseMessage;
  if (irm) {
    try {
      const p = irm.nativeFlowResponseMessage?.paramsJson ? JSON.parse(irm.nativeFlowResponseMessage.paramsJson) : null;
      if (p && p.id) return { id: String(p.id), text: '' };
    } catch {}
  }
  const lr = m.listResponseMessage;
  if (lr) return { id: String(lr.singleSelectReply?.selectedRowId || ''), text: String(lr.title || '') };
  return null;
}
// ---- Lista interativa Baileys 7 ({ list: { body, buttonText, sections } }) ----
// O clique volta como listResponseMessage.singleSelectReply.selectedRowId.
// O body PRECISA ser o texto da mensagem: com body vazio o WhatsApp mostra
// a lista vazia/"incompatível" e descarta o {text} ao lado (mesma causa raiz
// dos botões). Usada onde há mais de 3 opções (ex.: menus do addcase).
function opcoesLista(rows, tituloSecao, corpo) {
  return {
    list: {
      body: String(corpo || ''),
      buttonText: 'Selecionar',
      sections: [{
        title: String(tituloSecao || 'Opções').slice(0, 24),
        rows: (rows || []).slice(0, 10).map(r => ({
          id: String(r.id || ''), title: String(r.title || r.text || 'Opção').slice(0, 20)
        }))
      }]
    }
  };
}
async function enviarComLista(sock, jid, texto, rows, opts = {}) {
  const corpo = String(texto || '');
  try {
    await sock.sendMessage(jid, opcoesLista(rows, opts.tituloSecao, corpo.slice(0, 4000)));
    return true;
  } catch {
    try {
      const lista = (rows || []).map((r, i) => `[${i + 1}] ${r.title || r.text}`).join('\n');
      await sock.sendMessage(jid, { text: `${corpo}\n\n${lista}\n\nResponda com o número ou o nome.` });
      return true;
    } catch { return false; }
  }
}
module.exports = {
  lerConfig, uptimeStr, cabecalho, rodape, cartao, erro, sucesso, listarNumerado,
  enviarComBotoes, opcoesBotoes, conteudoInterativo, respostaBotao, opcoesLista, enviarComLista,
  bufferImagemMenu, bufferImagemMenuAsync, caminhoImagemMenu,
  DIR_MENU, ARQ_CUSTOM, ARQ_OFICIAL, URL_OFICIAL
};
