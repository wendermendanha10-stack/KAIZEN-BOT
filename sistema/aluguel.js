'use strict';
const { LojaJson } = require('./database');
const loja = new LojaJson('config/alugueis.json', {});
function salvar() { loja.salvar(); }
function get(grupoJid) { return loja.dados[grupoJid] || null; }
function ativo(grupoJid) {
  const a = get(grupoJid);
  return Boolean(a && a.ativo && (!a.expiraEm || a.expiraEm > Date.now()));
}
function adicionarTempo(grupoJid, ms) {
  const agora = Date.now();
  const atual = get(grupoJid);
  const base = atual && atual.expiraEm && atual.expiraEm > agora ? atual.expiraEm : agora;
  const novo = { ativo: true, criadoEm: atual?.criadoEm || agora, atualizadoEm: agora, expiraEm: base + ms };
  loja.dados[grupoJid] = novo; salvar(); return novo;
}
function remover(grupoJid) { const tinha = Boolean(loja.dados[grupoJid]); delete loja.dados[grupoJid]; salvar(); return tinha; }
function listar() { return Object.entries(loja.dados).map(([grupo, v]) => ({ grupo, ...v, ativoAgora: ativo(grupo) })); }
function tempoRestante(grupoJid) {
  const a = get(grupoJid);
  if (!a) return null;
  return Math.max(0, (a.expiraEm || 0) - Date.now());
}
function formatarDuracao(ms) {
  if (ms == null) return '-';
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
  return [d ? `${d}d` : '', h ? `${h}h` : '', m ? `${m}m` : '', `${sec}s`].filter(Boolean).join(' ') || '0s';
}
function parseDuracao(texto) {
  // aceita: 30m, 2h, 7d, "2h30m", "1 dia", "48 horas", "90 minutos"
  if (!texto) return null;
  const t = String(texto).toLowerCase().trim();
  let total = 0;
  const re = /(\d+(?:[.,]\d+)?)\s*(d|dia|dias|h|hora|horas|m|min|minuto|minutos|s|seg|segundo|segundos)/g;
  let m, achou = false;
  while ((m = re.exec(t))) {
    achou = true;
    const v = parseFloat(m[1].replace(',', '.'));
    const u = m[2];
    if (u.startsWith('d')) total += v * 86400000;
    else if (u.startsWith('h')) total += v * 3600000;
    else if (u === 'm' || u.startsWith('min')) total += v * 60000;
    else total += v * 1000;
  }
  return achou && total > 0 ? Math.round(total) : null;
}
function limparExpirados() {
  let n = 0;
  for (const [g, a] of Object.entries(loja.dados)) if (a.expiraEm && a.expiraEm <= Date.now()) { a.ativo = false; n++; }
  if (n) salvar();
  return n;
}
module.exports = { get, ativo, adicionarTempo, remover, listar, tempoRestante, formatarDuracao, parseDuracao, limparExpirados, _loja: loja };
