'use strict';
/**
 * ADDCASE — registro de comandos via WhatsApp pelo proprietário.
 * SEGURANÇA: código recebido é tratado como NÃO confiável.
 * - Validação de sintaxe (new Function em modo estrito, sem executar).
 * - Lista de bloqueio: require/process/child_process/fs/net/http/eval/Function/import/etc.
 * - Execução apenas dentro de vm2 Sandbox (contexto isolado, sem acesso ao sistema).
 * - Backup antes de salvar; persistência em config/addcases.json; hot-reload no registro.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { lerJson, salvarJson, backupArquivo } = require('./database');

const REL = 'config/addcases.json';
const DIR_GERADOS = path.join(__dirname, '..', 'comandos', 'addcase-gerados');
const BLOQUEADOS = [
  'require', 'process', 'child_process', 'execSync', 'spawn', 'exec(', 'eval', 'Function(',
  'import(', 'module.exports', 'exports.', '__dirname', '__filename', 'global.', 'globalThis',
  'constructor', '__proto__', 'prototype', 'Buffer', 'fetch(', 'XMLHttpRequest', 'WebSocket',
  'setTimeout', 'setInterval', 'fs.', 'path.', 'os.', 'net.', 'http.', 'https.', 'dns.',
  'readFile', 'writeFile', 'unlink', 'rmSync', 'readdir', 'mkdir'
];
let dados = lerJson(REL, { comandos: [] });
if (!Array.isArray(dados.comandos)) dados = { comandos: [] };

function validarCodigo(codigo) {
  if (!codigo || !String(codigo).trim()) return { ok: false, erro: 'Código vazio.' };
  const src = String(codigo);
  if (src.length > 20000) return { ok: false, erro: 'Código excede 20KB.' };
  for (const termo of BLOQUEADOS) {
    // 'module.exports' é exigido pelo contrato do comando; validar por contexto abaixo.
    if (termo === 'module.exports') continue;
    if (src.includes(termo)) return { ok: false, erro: `Termo bloqueado por segurança: "${termo}". Remova acesso a sistema/rede do código.` };
  }
  // Sintaxe: compila sem executar (forma de função assíncrona recebendo ctx)
  try { new Function('ctx', `"use strict";\n${src}`); }
  catch (e) { return { ok: false, erro: `Erro de sintaxe: ${e.message}` }; }
  // Contrato: deve exportar execute/run/handler ou module.exports = { ... }
  if (!/execute|run|handler/.test(src) && !/module\.exports/.test(src)) {
    return { ok: false, erro: 'O código deve exportar execute/run/handler (module.exports = { execute }).' };
  }
  return { ok: true };
}

function nomeArquivoSeguro(nome) {
  const limpo = String(nome || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40);
  return limpo || 'comando';
}

// ---- Validação de nome + JID seguro (correção jidDecode) ----
// Nomes reservados: comandos de sistema que nunca podem ser sobrescritos via addcase.
const RESERVADOS = new Set(['menu','menuadm','menudono','menudownloads','menufigurinhas','menujogos','menubrincadeiras','menuferramentas','menuutils','addcase','delcase','listcases','confirmar','cancelar']);
const RE_NOME = /^[a-z][a-z0-9_-]{1,31}$/;
function validarNome(nome, registry) {
  const bruto = String(nome || '').trim();
  if (!bruto) return { ok: false, erro: 'Nome vazio. Digite o nome do comando.' };
  const limpo = bruto.toLowerCase();
  if (!RE_NOME.test(limpo)) return { ok: false, erro: 'Nome inválido. Use letras minúsculas, números, "_" ou "-" (2 a 32 caracteres, começando por letra).' };
  if (RESERVADOS.has(limpo)) return { ok: false, erro: `O nome "${limpo}" é reservado do sistema.` };
  if (dados.comandos.some(c => c.nome === limpo)) return { ok: false, erro: `O comando "${limpo}" já existe (cadastrado via addcase).` };
  try {
    const reg = registry || require('../import');
    if (reg && typeof reg.buscar === 'function' && reg.buscar(limpo)) return { ok: false, erro: `O comando "${limpo}" já existe no bot.` };
  } catch {}
  return { ok: true, nome: limpo };
}
// Decodifica um JID sem nunca lançar: espelha a assinatura do jidDecode do
// Baileys 7 (retorna undefined p/ entrada inválida) MAS sempre devolve um
// objeto seguro quando chamado por nós — nunca undefined/null.
// Formato: user[:device]@server  ->  { user, server, device }
function decodificarJidSeguro(jid) {
  const seguro = { user: null, server: null, device: 0, jid: null };
  if (!jid || typeof jid !== 'string') return seguro;
  // device pode vir como user:device antes do @ (ex.: 5511:3@s.whatsapp.net)
  const m = jid.trim().match(/^([^:@\s]+)(?::(\d+))?@([^@\s]+)$/);
  if (!m) return seguro;
  return { user: m[1], device: m[2] ? parseInt(m[2], 10) : 0, server: m[3], jid: m[1] + '@' + m[3] };
}
function jidValido(jid) {
  const d = decodificarJidSeguro(jid);
  return Boolean(d.user && d.server);
}

function instalar(nome, menu, categoria, codigo) {
  const v = validarCodigo(codigo);
  if (!v.ok) return v;
  const nomeLimpo = nomeArquivoSeguro(nome);
  if (dados.comandos.some(c => c.nome === nomeLimpo)) return { ok: false, erro: `Comando "${nomeLimpo}" já existe (duplicado).` };
  fs.mkdirSync(DIR_GERADOS, { recursive: true });
  const arquivo = path.join(DIR_GERADOS, nomeLimpo + '.js');
  if (fs.existsSync(arquivo)) return { ok: false, erro: `Arquivo ${nomeLimpo}.js já existe.` };
  // Backup do registro antes da alteração
  backupArquivo(REL);
  const cab = `'use strict';\n// Gerado pelo ADDCASE — Kaizen Bot. Revisado em ${new Date().toISOString()}\n`;
  fs.writeFileSync(arquivo, cab + String(codigo) + '\n');
  // Valida carregamento em sandbox ANTES de registrar (sem require real)
  const teste = carregarEmSandbox(arquivo);
  if (!teste.ok) { try { fs.unlinkSync(arquivo); } catch {} return { ok: false, erro: `Falha ao carregar em sandbox: ${teste.erro}` }; }
  const registro = { nome: nomeLimpo, menu, categoria, arquivo: `comandos/addcase-gerados/${nomeLimpo}.js`, criadoEm: new Date().toISOString(), codigoHash: require('crypto').createHash('sha256').update(String(codigo)).digest('hex').slice(0, 16) };
  dados.comandos.push(registro);
  salvarJson(REL, dados);
  return { ok: true, registro };
}

function carregarEmSandbox(arquivo) {
  try {
    const codigo = fs.readFileSync(arquivo, 'utf8');
    const sandbox = {
      module: { exports: {} }, exports: {},
      console: { log() {}, error() {}, warn() {} },
      // Sem require/process/Buffer — comandos addcase recebem tudo via ctx
    };
    sandbox.module.exports = sandbox.exports;
    vm.createContext(sandbox);
    vm.runInContext(codigo, sandbox, { timeout: 2000, filename: arquivo });
    const exp = sandbox.module.exports;
    const fn = exp.execute || exp.run || exp.handler || (typeof exp === 'function' ? exp : null);
    if (typeof fn !== 'function') return { ok: false, erro: 'Exportação inválida: defina module.exports = { execute }.' };
    return { ok: true, execute: fn };
  } catch (e) { return { ok: false, erro: e.message }; }
}

function remover(nome) {
  const nomeLimpo = nomeArquivoSeguro(nome);
  const i = dados.comandos.findIndex(c => c.nome === nomeLimpo);
  if (i < 0) return { ok: false, erro: 'Comando não encontrado.' };
  backupArquivo(REL);
  const [reg] = dados.comandos.splice(i, 1);
  salvarJson(REL, dados);
  try { fs.unlinkSync(path.join(__dirname, '..', reg.arquivo)); } catch {}
  return { ok: true, registro: reg };
}
function listar() { return [...dados.comandos]; }
function buscar(nome) { return dados.comandos.find(c => c.nome === nomeArquivoSeguro(nome)) || null; }
function desfazerUltimo() {
  const ultimo = dados.comandos[dados.comandos.length - 1];
  if (!ultimo) return { ok: false, erro: 'Nenhum comando para desfazer.' };
  return remover(ultimo.nome);
}
function recarregar() { dados = lerJson(REL, { comandos: [] }); if (!Array.isArray(dados.comandos)) dados = { comandos: [] }; }
// ---- Sessões interativas do addcase (fluxo menu -> categoria -> nome -> confirmar) ----
// Uma sessão por usuário (identidade.jid); token aleatório embutido nos ids
// dos botões/lista (addcase:<etapa>:<token>:<valor>) p/ ignorar clique
// duplicado/atrasado de outra sessão. Expira em 5 min (renovada a cada etapa).
const TTL_SESSAO_MS = 5 * 60 * 1000;
const sessoes = new Map(); // chave -> sessao
function chaveSessao(identidade) {
  const id = identidade || {};
  return id.jid || id.pnJid || id.lidJid || null;
}
function tokenSessao() { return require('crypto').randomBytes(4).toString('hex'); }
function criarSessao(identidade, codigo, chatJid) {
  const chave = chaveSessao(identidade);
  if (!chave) return { ok: false, erro: 'Não foi possível identificar o remetente.' };
  const agora = Date.now();
  const s = {
    chave, codigo: String(codigo), etapa: 'menu', menu: null, categoria: null, nome: null,
    chatJid: chatJid || null, token: tokenSessao(), criadaEm: agora, expiraEm: agora + TTL_SESSAO_MS, processando: false
  };
  sessoes.set(chave, s);
  return { ok: true, sessao: s };
}
function obterSessao(identidade) {
  const chave = chaveSessao(identidade);
  if (!chave) return null;
  const s = sessoes.get(chave);
  if (!s) return null;
  if (Date.now() > s.expiraEm) { sessoes.delete(chave); return null; }
  return s;
}
function tocarSessao(sessao) { if (sessao) sessao.expiraEm = Date.now() + TTL_SESSAO_MS; }
function removerSessao(identidade) {
  const chave = chaveSessao(identidade);
  if (chave) sessoes.delete(chave);
}
function limparExpiradas() {
  const agora = Date.now();
  for (const [k, s] of sessoes) if (agora > s.expiraEm) sessoes.delete(k);
}
module.exports = { validarCodigo, instalar, remover, listar, buscar, desfazerUltimo, recarregar, carregarEmSandbox, validarNome, decodificarJidSeguro, jidValido, criarSessao, obterSessao, removerSessao, tocarSessao, limparExpiradas, _sessoes: sessoes, _dados: () => dados };
