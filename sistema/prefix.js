'use strict';
const { lerJson, salvarJson } = require('./database');
const REL = 'config/prefixos.json';
function carregar() {
  const dados = lerJson(REL, null);
  if (dados && Array.isArray(dados.prefixes)) return dados;
  const cfg = lerJson('sistema/config.json', { prefixes: ['.', '/', '!'] });
  return { prefixes: cfg.prefixes || ['.', '/'], multiPrefix: Boolean(cfg.multiPrefix) };
}
let estado = carregar();
function listar() { return [...estado.prefixes]; }
function salvar() { salvarJson(REL, estado); }
function adicionar(p) {
  if (!p || [...p].length > 5) return { ok: false, erro: 'Prefixo deve ter de 1 a 5 caracteres.' };
  if (estado.prefixes.includes(p)) return { ok: false, erro: 'Prefixo já existe.' };
  estado.prefixes.push(p); salvar(); return { ok: true };
}
function remover(p) {
  const i = estado.prefixes.indexOf(p);
  if (i < 0) return { ok: false, erro: 'Prefixo não encontrado.' };
  estado.prefixes.splice(i, 1); salvar(); return { ok: true };
}
function definirLista(lista) {
  const limpos = [...new Set(lista.map(s => s.trim()).filter(s => s && [...s].length <= 5))];
  if (!limpos.length) return { ok: false, erro: 'Nenhum prefixo válido.' };
  estado.prefixes = limpos; salvar(); return { ok: true };
}
function matchPrefix(texto) {
  if (!texto) return null;
  const ordenados = [...estado.prefixes].sort((a, b) => [...b].length - [...a].length);
  for (const p of ordenados) {
    if (texto.startsWith(p)) return { prefix: p, resto: texto.slice(p.length) };
  }
  return null;
}
function recarregar() { estado = carregar(); }
module.exports = { listar, adicionar, remover, definirLista, matchPrefix, recarregar, get estado() { return estado; } };
