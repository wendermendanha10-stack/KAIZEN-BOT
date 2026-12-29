'use strict';
const { LojaJson } = require('./database');
const cfg = require('./identidade').resolverIdentidade; // placeholder p/ evitar ciclo não usado
const config = require('./identidade-visual').lerConfig();
const ident = require('./identidade');

const gruposLoja = new LojaJson('config/grupos.json', {});
const advLoja = new LojaJson('config/advertencias.json', {});
const blackLoja = new LojaJson('config/blacklist.json', {});
const palavrasLoja = new LojaJson('config/palavras-proibidas.json', { global: [], porGrupo: {} });
// Banimentos DO GRUPO (registros por grupo, com historico) — sistema
// separado da blacklist global do bot (config/blacklist.json). O unban
// opera aqui: funciona mesmo com o usuario fora do grupo e preserva
// historico (ativo=false) em vez de apagar a prova do banimento.
const banidosLoja = new LojaJson('config/banidos.json', {});

function grupoCfg(jid) {
  if (!gruposLoja.dados[jid]) gruposLoja.dados[jid] = { protecoes: {}, muted: {}, welcome: null, farewell: null, regras: null, antilink: false, antiinvite: false, antipalavra: false, antispam: false, antiflood: false, anticontato: false, antimidia: false, antistatus: false, antidocumento: false, antieventos: false, antidelete: false };
  return gruposLoja.dados[jid];
}
function salvarGrupos() { gruposLoja.salvar(); }
function ehDono(identidade) {
  const dono = String(config.ownerNumber || '').replace(/\D/g, '');
  if (!identidade || !identidade.numero || !dono) return false;
  return identidade.numero === dono;
}
function ehDonoPorNumero(numero) { return String(numero || '').replace(/\D/g, '') === String(config.ownerNumber || '').replace(/\D/g, ''); }
async function ehAdmin(sock, chatJid, identidade) {
  if (!ident.ehGrupo(chatJid)) return false;
  try {
    const meta = await sock.groupMetadata(chatJid);
    return (meta.participants || []).some(p => ident.participanteEhAdmin(p, identidade));
  } catch { return false; }
}
async function ehAdminBot(sock, chatJid) {
  try {
    const meta = await sock.groupMetadata(chatJid);
    const me = sock.user.id;
    const eu = (meta.participants || []).find(p => ident.mesmoUsuario(p.id, me) || ident.mesmoUsuario(p.lid, me) || ident.mesmoUsuario(p.jid, me));
    return Boolean(eu && (eu.admin === 'admin' || eu.admin === 'superadmin'));
  } catch { return false; }
}
function naBlacklist(identidade) {
  const lista = blackLoja.dados.jids || [];
  return lista.some(j => ident.mesmoUsuario(j, identidade.jid) || ident.mesmoUsuario(j, identidade.pnJid));
}
// Origem opcional: quando o bloqueio vem de um banimento de grupo, o unban
// desse grupo pode remover SOMENTE esse bloqueio associado. Registros
// legados (sem meta) continuam funcionando como blacklist global simples.
function adicionarBlacklist(jid, meta = null) {
  blackLoja.dados.jids = blackLoja.dados.jids || [];
  blackLoja.dados.metas = blackLoja.dados.metas || {};
  if (!blackLoja.dados.jids.includes(jid)) blackLoja.dados.jids.push(jid);
  if (meta && (meta.grupo || meta.por)) blackLoja.dados.metas[jid] = { grupo: meta.grupo || null, por: meta.por || null, em: Date.now() };
  blackLoja.salvar();
}
function removerBlacklist(jid) {
  blackLoja.dados.jids = (blackLoja.dados.jids || []).filter(x => x !== jid);
  if (blackLoja.dados.metas) delete blackLoja.dados.metas[jid];
  blackLoja.salvar();
}
function metaBlacklist(jid) { return (blackLoja.dados.metas || {})[ident.normalizarJid(jid)] || null; }
// Remove da blacklist SOMENTE se o bloqueio registrado estiver associado a
// ESTE grupo (meta.grupo === gid) — nunca apaga blacklist global alheia.
function removerBlacklistDoBanimento(gid, jid) {
  const meta = metaBlacklist(jid);
  if (!meta || meta.grupo !== gid) return false;
  removerBlacklist(jid);
  return true;
}

function advsDoGrupo(jid) { return advLoja.dados[jid] || {}; }
function adicionarAdv(jid, userJid, motivo = '') {
  advLoja.dados[jid] = advLoja.dados[jid] || {};
  const cur = advLoja.dados[jid][userJid] || { count: 0, historico: [] };
  cur.count++; cur.historico.push({ em: Date.now(), motivo });
  advLoja.dados[jid][userJid] = cur; advLoja.salvar();
  return cur;
}
function removerAdv(jid, userJid) {
  if (advLoja.dados[jid]?.[userJid]) { advLoja.dados[jid][userJid].count = Math.max(0, advLoja.dados[jid][userJid].count - 1); advLoja.salvar(); return advLoja.dados[jid][userJid]; }
  return null;
}
function limparAdv(jid, userJid) { if (advLoja.dados[jid]) delete advLoja.dados[jid][userJid]; advLoja.salvar(); }
function verAdv(jid, userJid) { return advLoja.dados[jid]?.[userJid] || { count: 0, historico: [] }; }

function palavrasDoGrupo(jid) { return [...(palavrasLoja.dados.global || []), ...((palavrasLoja.dados.porGrupo || {})[jid] || [])]; }
function addPalavra(jid, palavra) {
  palavra = String(palavra).toLowerCase().trim(); if (!palavra) return false;
  palavrasLoja.dados.porGrupo = palavrasLoja.dados.porGrupo || {};
  palavrasLoja.dados.porGrupo[jid] = palavrasLoja.dados.porGrupo[jid] || [];
  if (!palavrasLoja.dados.porGrupo[jid].includes(palavra)) palavrasLoja.dados.porGrupo[jid].push(palavra);
  palavrasLoja.salvar(); return true;
}
function delPalavra(jid, palavra) {
  palavra = String(palavra).toLowerCase().trim();
  const arr = (palavrasLoja.dados.porGrupo || {})[jid] || [];
  const i = arr.indexOf(palavra); if (i >= 0) arr.splice(i, 1);
  palavrasLoja.salvar(); return i >= 0;
}
function limparPalavras(jid) { if (palavrasLoja.dados.porGrupo) palavrasLoja.dados.porGrupo[jid] = []; palavrasLoja.salvar(); }

// ---- Registro de banidos por grupo ----
function _chaveBan(gid, jid) {
  const mapa = banidosLoja.dados[gid] || {};
  const alvo = ident.normalizarJid(jid);
  return Object.keys(mapa).find(k => ident.mesmoUsuario(k, alvo)) || null;
}
function registrarBanimento(gid, jid, info = {}) {
  banidosLoja.dados[gid] = banidosLoja.dados[gid] || {};
  const chave = _chaveBan(gid, jid) || ident.normalizarJid(jid);
  if (!chave) return null;
  const cur = banidosLoja.dados[gid][chave] || { jid: chave, ativo: true, historico: [] };
  cur.jid = chave; cur.ativo = true; cur.banidoEm = Date.now();
  if (info.por) cur.por = ident.normalizarJid(info.por);
  cur.historico = [...(cur.historico || []), { em: Date.now(), acao: 'ban', por: cur.por || null, motivo: String(info.motivo || '').slice(0, 200) }].slice(-20);
  banidosLoja.dados[gid][chave] = cur; banidosLoja.salvar();
  return cur;
}
function removerBanimento(gid, jid, info = {}) {
  const chave = _chaveBan(gid, jid);
  if (!chave) return null;
  const cur = banidosLoja.dados[gid][chave];
  cur.ativo = false; cur.desbanidoEm = Date.now();
  cur.historico = [...(cur.historico || []), { em: Date.now(), acao: 'unban', por: info.por ? ident.normalizarJid(info.por) : null }].slice(-20);
  banidosLoja.salvar();
  return cur;
}
function listarBanidos(gid) {
  return Object.values(banidosLoja.dados[gid] || {}).filter(b => b && b.ativo !== false);
}
function estaBanido(gid, identidadeOuJid) {
  const mapa = banidosLoja.dados[gid] || {};
  const alvos = typeof identidadeOuJid === 'string'
    ? [identidadeOuJid]
    : [identidadeOuJid?.jid, identidadeOuJid?.pnJid, identidadeOuJid?.lidJid].filter(Boolean);
  return Object.values(mapa).some(b => b && b.ativo !== false && alvos.some(a => ident.mesmoUsuario(b.jid, a)));
}

module.exports = { grupoCfg, salvarGrupos, ehDono, ehDonoPorNumero, ehAdmin, ehAdminBot, naBlacklist, adicionarBlacklist, removerBlacklist, metaBlacklist, removerBlacklistDoBanimento, adicionarAdv, removerAdv, limparAdv, verAdv, advsDoGrupo, palavrasDoGrupo, addPalavra, delPalavra, limparPalavras, registrarBanimento, removerBanimento, listarBanidos, estaBanido, _grupos: gruposLoja, _adv: advLoja, _black: blackLoja, _palavras: palavrasLoja, _banidos: banidosLoja };
