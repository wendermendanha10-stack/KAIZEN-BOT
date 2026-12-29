'use strict';
/**
 * Registro de comandos (hot-reload). Cada arquivo em comandos/<categoria>/*.js
 * exporta: { name, aliases?, category, ownerOnly?, adminOnly?, groupOnly?, execute(ctx) }
 * ou simplesmente module.exports = { execute } (nome = nome do arquivo).
 * Comandos addcase são carregados em sandbox (sem require real).
 */
const fs = require('fs');
const path = require('path');
const addcase = require('./sistema/addcase');

const BASE = path.join(__dirname, 'comandos');
const CATEGORIAS = ['dono', 'admin', 'grupo', 'figurinhas', 'downloads', 'jogos', 'brincadeiras', 'ferramentas', 'utils', 'outros'];
const comandos = new Map(); // nome/alias -> def

function registrar(def, origem) {
  if (!def || typeof def.execute !== 'function') return false;
  const nome = String(def.name || origem).toLowerCase();
  const nomes = [nome, ...(def.aliases || []).map(a => String(a).toLowerCase())];
  for (const n of nomes) {
    if (comandos.has(n)) return false; // não sobrescreve
  }
  const registro = { ...def, name: nome, category: def.category || origemCategoria(origem), aliases: def.aliases || [], origem };
  for (const n of nomes) comandos.set(n, registro);
  return true;
}
function origemCategoria(p) {
  const rel = path.relative(BASE, p);
  return rel.split(path.sep)[0] || 'outros';
}
function carregarArquivo(arquivo) {
  try {
    delete require.cache[require.resolve(arquivo)];
    const mod = require(arquivo);
    const base = path.basename(arquivo, '.js');
    if (typeof mod === 'function') return registrar({ name: base, execute: mod }, arquivo);
    if (mod && typeof mod.execute === 'function') return registrar({ name: base, ...mod }, arquivo);
    return false;
  } catch (e) { console.error(`[KAIZEN] Erro ao carregar ${arquivo}: ${e.message}`); return false; }
}
function carregarAddcases() {
  let n = 0;
  for (const reg of addcase.listar()) {
    const arquivo = path.join(__dirname, reg.arquivo);
    const sand = addcase.carregarEmSandbox(arquivo);
    if (!sand.ok) { console.error(`[KAIZEN] Addcase inválido ${reg.nome}: ${sand.erro}`); continue; }
    // O registro guarda menu/categoria exibidos; a execução é embrulhada:
    // valida JIDs do ctx antes de chamar o código do usuário e converte
    // qualquer erro de destructure do Baileys (jidDecode undefined) em erro
    // claro — sem esconder a exceção nem usar JID fictício.
    const executarAddcase = async (ctx) => {
      const jidOk = (v) => addcase.jidValido(v);
      const alvo = ctx && (ctx.chatJid || ctx.remoteJid || ctx.chat || ctx.from);
      if (!alvo || !jidOk(alvo)) throw new Error('JID do chat inválido/ausente ao executar comando addcase "' + reg.nome + '" (contexto incompleto).');
      if (!ctx.sock || typeof ctx.sock.sendMessage !== 'function') throw new Error('Socket do WhatsApp indisponível ao executar o comando addcase "' + reg.nome + '".');
      try {
        await sand.execute(ctx);
      } catch (e) {
        if (e && /jidDecode/.test(String(e.message || ''))) {
          throw new Error('Falha de JID no comando addcase "' + reg.nome + '": ' + e.message + ' — verifique se o código usa ctx.chatJid/ctx.userJid (nunca undefined) ao enviar mensagens.');
        }
        throw e;
      }
    };
    const ok = registrar({ name: reg.nome, category: reg.categoria, menu: reg.menu, execute: executarAddcase, addcase: true }, arquivo);
    if (ok) n++;
  }
  return n;
}
function carregarTudo() {
  comandos.clear();
  for (const cat of CATEGORIAS) {
    const dir = path.join(BASE, cat);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.js'))) carregarArquivo(path.join(dir, f));
  }
  carregarAddcases();
  return comandos;
}
function buscar(nome) { return comandos.get(String(nome || '').toLowerCase()) || null; }
function tamanho() { return new Set([...comandos.values()].map(c => c.name)).size; }
function todos() { return [...new Set(comandos.values())]; }
function porCategoria(cat) { return todos().filter(c => c.category === cat).map(c => c.name).sort(); }
function porMenu(menu) { return todos().filter(c => c.menu === menu || c.category === menu); }
module.exports = { carregarTudo, carregarArquivo, carregarAddcases, registrar, buscar, tamanho, todos, porCategoria, porMenu, _mapa: comandos };
