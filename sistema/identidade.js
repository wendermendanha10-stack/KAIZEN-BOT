'use strict';
/**
 * Sistema de identidade PN / JID / LID — Kaizen Bot
 * Nunca presume que um LID seja número de telefone.
 * Fontes (ordem de confiança): participantPn/senderPn/remoteJidAlt (PN explícito),
 * participant/remoteJid (pode ser PN ou LID conforme sufixo).
 */
const fs = require('fs');
const path = require('path');
const MAP_FILE = path.join(__dirname, '..', 'config', 'lid-map.json');
let lidMap = {};
try { if (fs.existsSync(MAP_FILE)) lidMap = JSON.parse(fs.readFileSync(MAP_FILE, 'utf8')); } catch {}
function salvarMap() { try { fs.writeFileSync(MAP_FILE, JSON.stringify(lidMap, null, 2)); } catch {} }
function normalizarJid(jid) {
  if (!jid || typeof jid !== 'string') return null;
  return jid.split(':')[0].trim();
}
function tipoJid(jid) {
  const j = normalizarJid(jid);
  if (!j) return 'desconhecido';
  if (j.endsWith('@lid')) return 'lid';
  if (j.endsWith('@s.whatsapp.net')) return 'pn';
  if (j.endsWith('@g.us')) return 'grupo';
  if (j.endsWith('@broadcast')) return 'broadcast';
  if (j.endsWith('@newsletter')) return 'newsletter';
  return 'outro';
}
function numeroDeJidPn(jid) {
  const j = normalizarJid(jid);
  if (!j || !j.endsWith('@s.whatsapp.net')) return null;
  return j.replace('@s.whatsapp.net', '');
}
function registrarLid(lid, pnJid) {
  const l = normalizarJid(lid), p = normalizarJid(pnJid);
  if (l && p && l.endsWith('@lid') && p.endsWith('@s.whatsapp.net')) { lidMap[l] = p; salvarMap(); }
}
function pnDoLid(lid) {
  const l = normalizarJid(lid);
  return l && lidMap[l] ? lidMap[l] : null;
}
function resolverIdentidade(msg) {
  const key = (msg && msg.key) || {};
  const candidatos = [
    { valor: key.participantPn, fonte: 'participantPn' },
    { valor: key.senderPn, fonte: 'senderPn' },
    { valor: key.participantAlt, fonte: 'participantAlt' },
    { valor: key.remoteJidAlt, fonte: 'remoteJidAlt' },
    { valor: key.participant, fonte: 'participant' },
    { valor: key.remoteJid, fonte: 'remoteJid' }
  ];
  let pnJid = null, lidJid = null, fontePn = null, fonteLid = null;
  for (const c of candidatos) {
    if (!c.valor) continue;
    const t = tipoJid(c.valor);
    if (t === 'pn' && !pnJid) { pnJid = normalizarJid(c.valor); fontePn = c.fonte; }
    if (t === 'lid' && !lidJid) { lidJid = normalizarJid(c.valor); fonteLid = c.fonte; }
  }
  // Mapeamento LID->PN aprendido
  if (!pnJid && lidJid) { const m = pnDoLid(lidJid); if (m) { pnJid = m; fontePn = 'lid-map'; } }
  // Aprender mapeamento quando ambos presentes
  if (pnJid && lidJid) registrarLid(lidJid, pnJid);
  const jidPrincipal = pnJid || lidJid || normalizarJid(key.participant || key.remoteJid);
  return {
    jid: jidPrincipal,
    pnJid,
    lidJid,
    numero: pnJid ? numeroDeJidPn(pnJid) : null, // null se só houver LID — nunca inventar
    confiavel: Boolean(pnJid),
    fontePn, fonteLid,
    tipo: pnJid ? 'pn' : lidJid ? 'lid' : 'desconhecido'
  };
}
function obterNumero(id) { return id ? id.numero : null; }
function obterJid(id) { return id ? id.jid : null; }
function obterLid(id) { return id ? id.lidJid : null; }
function identificarRemetente(msg) {
  const id = resolverIdentidade(msg);
  return { ...id, pushname: msg?.pushName || msg?.message?.conversation || '' };
}
function mesmoUsuario(aJid, bJid) {
  if (!aJid || !bJid) return false;
  const a = normalizarJid(aJid), b = normalizarJid(bJid);
  if (a === b) return true;
  if (tipoJid(a) === 'lid' && pnDoLid(a) === b) return true;
  if (tipoJid(b) === 'lid' && pnDoLid(b) === a) return true;
  return false;
}
function participanteEhAdmin(participante, identidade) {
  if (!participante || !identidade) return false;
  const admin = participante.admin === 'admin' || participante.admin === 'superadmin';
  if (!admin) return false;
  // Confere por PN, JID ou LID mapeado
  const alvos = [participante.id, participante.jid, participante.lid, participante.pn].filter(Boolean);
  return alvos.some(t => mesmoUsuario(t, identidade.pnJid) || mesmoUsuario(t, identidade.lidJid) || mesmoUsuario(t, identidade.jid));
}
async function verificarAdministrador(sock, chatJid, identidade) {
  try {
    const meta = await sock.groupMetadata(chatJid);
    const parts = meta.participants || [];
    return parts.some(p => participanteEhAdmin(p, identidade));
  } catch { return false; }
}
function ehGrupo(jid) { return typeof jid === 'string' && jid.endsWith('@g.us'); }
function ehProprio(sock, msg) {
  try { return sock.user && msg.key.participant && mesmoUsuario(msg.key.participant, sock.user.jid || sock.user.id); } catch { return false; }
}
// ---- Rotulos de exibicao (nunca tratar LID como numero de telefone) ----
// Bug corrigido: confirmacoes exibiam "@184125482872964" (o LID cru como se
// fosse telefone). Regra: PN -> @<numero>; LID com nome no grupo -> nome;
// LID sem nome -> "participante (ID oculto)". A mencao valida no WhatsApp
// continua sendo o JID real no array `mentions` (o app resolve o nome).
function nomeDeParticipante(p) {
  if (!p) return null;
  return p.name || p.notify || p.username || null;
}
function encontrarParticipante(meta, jid) {
  return (meta?.participants || []).find(p => mesmoUsuario(p.id, jid) || mesmoUsuario(p.lid, jid) || mesmoUsuario(p.phoneNumber, jid) || mesmoUsuario(p.jid, jid)) || null;
}
function rotuloUsuario(jid, participante) {
  const j = normalizarJid(jid);
  if (!j) return 'usuário';
  if (tipoJid(j) === 'pn') return '@' + numeroDeJidPn(j);
  const nome = nomeDeParticipante(participante);
  if (nome) return String(nome);
  return 'participante (ID oculto)';
}
// Texto de MENCAO REAL p/ rankings: "@<usuario do JID>" casando com o JID
// enviado no array `mentions` (o WhatsApp renderiza o nome do contato).
// PN -> @numero; LID -> @<digitos do LID> (nunca apresentar como telefone,
// apenas a forma de mencao que o app resolve). Sem isso o texto sai como
// "participante (ID oculto)" e ninguem e mencionado de verdade.
function mencaoDeParticipante(jid, participante) {
  const j = normalizarJid(jid);
  if (!j) return 'participante';
  if (tipoJid(j) === 'pn') return '@' + numeroDeJidPn(j);
  if (tipoJid(j) === 'lid') return '@' + j.split('@')[0];
  const nome = nomeDeParticipante(participante);
  return nome ? String(nome) : 'participante';
}
async function resolverRotulo(sock, chatJid, jid) {
  let p = null;
  try { p = encontrarParticipante(await sock.groupMetadata(chatJid), jid); } catch {}
  return rotuloUsuario(jid, p);
}
async function resolverNomeExibicao(sock, chatJid, jid, pushnameHint) {
  let p = null;
  try { p = encontrarParticipante(await sock.groupMetadata(chatJid), jid); } catch {}
  const nome = nomeDeParticipante(p);
  if (nome) return String(nome);
  if (pushnameHint) return String(pushnameHint);
  const j = normalizarJid(jid);
  if (j && tipoJid(j) === 'pn') return numeroDeJidPn(j);
  return 'Participante';
}
module.exports = { normalizarJid, tipoJid, numeroDeJidPn, registrarLid, pnDoLid, resolverIdentidade, obterNumero, obterJid, obterLid, identificarRemetente, verificarAdministrador, participanteEhAdmin, mesmoUsuario, ehGrupo, ehProprio, nomeDeParticipante, encontrarParticipante, rotuloUsuario, mencaoDeParticipante, resolverRotulo, resolverNomeExibicao, _lidMap: lidMap };
