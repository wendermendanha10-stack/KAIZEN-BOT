'use strict';
const { LojaJson } = require('./database');
const loja = new LojaJson('config/tempo-pg.json', {});
let sockRef = null;
function vincularSock(sock) { sockRef = sock; }
function get(jid) { return loja.dados[jid] || null; }
function definir(jid, cfg) { loja.dados[jid] = cfg; loja.salvar(); return cfg; }
function remover(jid) { delete loja.dados[jid]; loja.salvar(); }
function agoraEm(tz) {
  try { return new Date(new Date().toLocaleString('en-US', { timeZone: tz || 'America/Sao_Paulo' })); }
  catch { return new Date(); }
}
function deveEstarAberto(cfg, data) {
  const dias = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];
  const diaSem = dias[data.getDay()];
  if (cfg.dias && cfg.dias.length && !cfg.dias.includes(diaSem)) return false;
  const hhmm = `${String(data.getHours()).padStart(2, '0')}:${String(data.getMinutes()).padStart(2, '0')}`;
  if (cfg.abrir && cfg.fechar) return hhmm >= cfg.abrir && hhmm < cfg.fechar;
  return null; // sem janela definida
}
async function tick() {
  if (!sockRef) return;
  for (const [jid, cfg] of Object.entries(loja.dados)) {
    if (!cfg || cfg.off) continue;
    try {
      const data = agoraEm(cfg.tz);
      const esperado = deveEstarAberto(cfg, data);
      if (esperado == null) continue;
      const meta = await sockRef.groupMetadata(jid).catch(() => null);
      if (!meta) continue;
      const aberto = !meta.announce;
      if (esperado && !aberto) await sockRef.groupSettingUpdate(jid, 'not_announcement');
      if (!esperado && aberto) await sockRef.groupSettingUpdate(jid, 'announcement');
    } catch {}
  }
}
let timer = null;
function iniciar(intervaloMs = 30000) { if (!timer) timer = setInterval(tick, intervaloMs); }
function parar() { if (timer) clearInterval(timer); timer = null; }
module.exports = { get, definir, remover, vincularSock, iniciar, parar, tick, deveEstarAberto, _loja: loja };
