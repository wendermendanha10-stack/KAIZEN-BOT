'use strict';
/**
 * RANKATIVO — ranking de atividade do grupo.
 * Conta mensagens válidas de participantes (texto/mídia/comando) por
 * usuário/grupo, persistindo em config/rank-ativo.json. Ignora: mensagens
 * do próprio bot (fromMe), eventos de protocolo (revoke/reação), mensagens
 * sem id (não dá para dedupar) e IDs já contados (reemissão do Baileys).
 * Não agenda nada sozinho: a consulta é sob demanda via comando .rankativo;
 * o agendador existente (abrir/fechar grupo) não é alterado.
 */
const { LojaJson } = require('./database');
const ident = require('./identidade');

const loja = new LojaJson('config/rank-ativo.json', { grupos: {} });
const vistos = new Map(); // chave -> ts (dedupe em memória, janela de 10 min)
const JANELA_DEDUPE_MS = 10 * 60 * 1000;
let sujo = false;

function garantirGrupo(gid) {
  if (!loja.dados.grupos[gid]) loja.dados.grupos[gid] = { total: 0, usuarios: {} };
  return loja.dados.grupos[gid];
}
function salvarSeSujo() {
  if (!sujo) return;
  sujo = false;
  loja.salvar();
}
function registrarMensagem(msg, identidade) {
  try {
    const key = (msg && msg.key) || {};
    const gid = key.remoteJid;
    if (!gid || !ident.ehGrupo(gid)) return false;
    if (key.fromMe) return false;
    if (!key.id) return false;
    if (!identidade || (!identidade.jid && !identidade.pnJid && !identidade.lidJid)) return false;
    const m = msg.message || {};
    // eventos de protocolo/reação não são atividade de participante
    if (m.protocolMessage || m.reactionMessage || m.pollUpdateMessage) return false;
    const agora = Date.now();
    for (const [k, t] of vistos) { if (agora - t > JANELA_DEDUPE_MS) vistos.delete(k); }
    const chaveDedupe = gid + '|' + (identidade.jid || '') + '|' + key.id;
    if (vistos.has(chaveDedupe)) return false;
    vistos.set(chaveDedupe, agora);
    // chave estável: PN quando houver; senão o LID (nunca inventar telefone)
    const chaveUser = identidade.pnJid || identidade.lidJid || identidade.jid;
    const g = garantirGrupo(gid);
    const u = g.usuarios[chaveUser] || { total: 0, primeira: agora, ultima: agora };
    u.total++; u.ultima = agora;
    if (identidade.lidJid && identidade.pnJid) u.lid = identidade.lidJid;
    g.usuarios[chaveUser] = u;
    g.total++;
    sujo = true;
    salvarSeSujo();
    return true;
  } catch { return false; }
}
function top(gid, limite = 10) {
  const g = loja.dados.grupos[gid];
  if (!g) return [];
  return Object.entries(g.usuarios)
    .map(([jid, u]) => ({ jid, total: u.total, ultima: u.ultima }))
    .sort((a, b) => b.total - a.total)
    .slice(0, limite);
}
function estatisticas(gid) {
  const g = loja.dados.grupos[gid];
  if (!g) return { total: 0, participantes: 0, lider: null };
  const lista = top(gid, 1);
  return { total: g.total || 0, participantes: Object.keys(g.usuarios).length, lider: lista[0] || null };
}
function contar(gid, jid) {
  const g = loja.dados.grupos[gid];
  if (!g) return 0;
  const alvo = ident.normalizarJid(jid);
  const chave = Object.keys(g.usuarios).find(k => ident.mesmoUsuario(k, alvo));
  return chave ? g.usuarios[chave].total : 0;
}
module.exports = { registrarMensagem, top, estatisticas, contar, _loja: loja, _vistos: vistos };
