'use strict';
const { enviarComBotoes } = require('./identidade-visual');
const pendentes = new Map(); // chave: chatJid|userJid|acaoId -> {resolver, expira}
function chave(chatJid, userJid, id) { return `${chatJid}|${userJid}|${id}`; }
async function confirmar(sock, chatJid, userJid, titulo, texto, id = 'confirm', timeoutMs = 60000, opts = {}) {
  const k = chave(chatJid, userJid, id);
  pendentes.set(k, { expira: Date.now() + timeoutMs });
  const msg = `『 改 善 』 K A I Z E N\n\n𖦹 ${titulo}\n\n${texto}\n\nResponda CONFIRMAR ou CANCELAR em ${Math.round(timeoutMs / 1000)}s.`;
  await enviarComBotoes(sock, chatJid, msg, [
    { id: `confirmar:${id}`, text: String(opts.btnConfirmar || '✅ Confirmar').slice(0, 20) },
    { id: `cancelar:${id}`, text: String(opts.btnCancelar || '❌ Cancelar').slice(0, 20) }
  ], { imagem: false });
  const inicio = Date.now();
  return new Promise(resolve => {
    const iv = setInterval(() => {
      const p = pendentes.get(k);
      if (!p) { clearInterval(iv); resolve(true); return; }
      if (p.resultado != null) { clearInterval(iv); pendentes.delete(k); resolve(p.resultado); return; }
      if (Date.now() - inicio > timeoutMs) { clearInterval(iv); pendentes.delete(k); resolve(false); }
    }, 500);
  });
}
function responder(chatJid, userJid, texto) {
  const t = String(texto || '').trim().toLowerCase();
  const ehConfirmar = t === 'confirmar' || t === 'confirm' || t.startsWith('confirmar:');
  const ehCancelar = t === 'cancelar' || t === 'cancel' || t.startsWith('cancelar:');
  if (!ehConfirmar && !ehCancelar) return false;
  // Clique com id (confirmar:<idAcao>) resolve SOMENTE a acao daquele id —
  // antes um clique resolvia todas as pendencias do usuario no chat.
  // Texto puro CONFIRMAR/CANCELAR resolve a pendencia mais antiga dele.
  const idAcao = t.includes(':') ? t.slice(t.indexOf(':') + 1) : null;
  let achou = false;
  for (const [k, v] of pendentes.entries()) {
    const partes = k.split('|');
    const c = partes[0], u = partes[1], idPendente = partes.slice(2).join('|');
    if (c !== chatJid || u !== userJid) continue;
    if (idAcao) { if (idPendente === idAcao) { v.resultado = ehConfirmar; achou = true; } }
    else if (!achou) { v.resultado = ehConfirmar; achou = true; }
  }
  return achou;
}
module.exports = { confirmar, responder, _pendentes: pendentes };
