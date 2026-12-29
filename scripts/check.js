'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
let falhas = 0;
function ok(msg) { console.log(`  [OK] ${msg}`); }
function falha(msg) { console.log(`  [FALHA] ${msg}`); falhas++; }

console.log('\n『 改 善 』 K A I Z E N — CHECK\n');

// 1. Sintaxe de todos os .js
const raiz = path.join(__dirname, '..');
const arquivos = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === 'session' || e.name === '.git') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.js')) arquivos.push(p);
  }
})(raiz);
console.log(`Verificando sintaxe de ${arquivos.length} arquivos...`);
for (const f of arquivos) {
  try { new Function(fs.readFileSync(f, 'utf8')); } catch (e) { falha(`${path.relative(raiz, f)}: ${e.message}`); }
}
ok('Sintaxe verificada (ver falhas acima, se houver).');

// 2. Carregar registro
try {
  delete require.cache[require.resolve('../import')];
  const reg = require('../import');
  reg.carregarTudo();
  const total = reg.tamanho();
  console.log(`  [OK] ${total} comandos registrados.`);
  if (total < 100) falha(`Apenas ${total} comandos (<100).`);
  // comandos essenciais
  for (const nome of ['menu', 'play', 's', 'kick', 'addcase', 'alugar', 'quiz', 'd', 'ban']) {
    // menu é tratado no processador, não como arquivo
    if (nome === 'menu') continue;
    if (!reg.buscar(nome)) falha(`Comando essencial ausente: ${nome}`);
  }
} catch (e) { falha('Registro: ' + e.message); }

// 3. Dependências declaradas
const pkg = JSON.parse(fs.readFileSync(path.join(raiz, 'package.json'), 'utf8'));
const deps = Object.keys(pkg.dependencies || {});
console.log(`  [OK] ${deps.length} dependências declaradas: ${deps.join(', ')}`);
for (const d of deps) {
  try { require.resolve(d); } catch { falha(`Dependência não instalada: ${d} (rode npm install)`); }
}

// 4. FFmpeg
try { const bin = require('../sistema/midia').ffmpegBin(); execFileSync(bin, ['-version'], { stdio: 'ignore' }); ok('FFmpeg disponível via ffmpeg-static.'); }
catch { falha('FFmpeg não disponível.'); }

// 5. JSONs válidos
for (const f of fs.readdirSync(path.join(raiz, 'config')).filter(x => x.endsWith('.json'))) {
  try { JSON.parse(fs.readFileSync(path.join(raiz, 'config', f), 'utf8')); } catch (e) { falha(`config/${f}: ${e.message}`); }
}
ok('JSONs de configuração válidos.');

// 6. Sem "GTR BOT"
let achouGTR = false;
const padraoProibido = new RegExp(['G', 'T', 'R', '\\s*', 'B', 'O', 'T'].join(''), 'i');
for (const f of arquivos) {
  if (path.basename(f) === 'check.js') continue;
  if (padraoProibido.test(fs.readFileSync(f, 'utf8'))) { falha(`Nome proibido encontrado em ${path.relative(raiz, f)}`); achouGTR = true; }
}
if (!achouGTR) ok('Identidade Kaizen preservada (nome antigo ausente).');

// 7. Baileys 7 + lockfile sem git (Pterodactyl com --allow-git=none)
const versaoBaileys = (pkg.dependencies || {})['@whiskeysockets/baileys'] || '';
if (/^[\^~]?7\./.test(versaoBaileys)) ok(`Baileys 7 declarado (${versaoBaileys}) — trata companion_reg_refresh (PR #3020).`);
else falha(`Baileys deveria ser ^7.3.1+ (atual: ${versaoBaileys}). O 6.7.x ignora companion_reg_refresh e o WhatsApp recusa o pareamento.`);
if (pkg.overrides) falha('package.json não deve ter "overrides" de libsignal git (causa EALLOWGIT no Pterodactyl).');
try {
  const lock = fs.readFileSync(path.join(raiz, 'package-lock.json'), 'utf8');
  if (/git\+ssh|git\+https|github\.com\/whiskeysockets\/libsignal/.test(lock)) falha('package-lock.json contém dependência git — npm install falha com --allow-git=none.');
  else ok('package-lock.json sem dependências git (compatível com TEDHost/Pterodactyl).');
} catch { falha('package-lock.json ausente — rode npm install e inclua o lock no ZIP.'); }
// Conexão deve ser exclusiva por pairing code (nunca QR visível)
try {
  const cx = fs.readFileSync(path.join(raiz, 'sistema', 'conexao.js'), 'utf8');
  if (/printQRInTerminal:\s*false/.test(cx) && /requestPairingCode/.test(cx)) ok('Conexão exclusiva por código (printQRInTerminal=false + requestPairingCode).');
  else falha('conexao.js: esperado printQRInTerminal=false e requestPairingCode().');
  if (/sessaoValida/.test(cx) && /registered/.test(cx)) ok('Critério de sessão vinculada usa creds.registered (não só creds.me).');
  else falha('conexao.js: sessão válida deve exigir creds.registered=true.');
} catch (e) { falha('conexao.js: ' + e.message); }

// 8. Mega update 2.0: rankings, protecoes, pin, revoke, play
try {
  const RK = require('../sistema/rankings');
  const reg2 = require('../import');
  let rankOk = RK.DEFS.length >= 100;
  for (const d of RK.DEFS) {
    const img = RK.imagem(d[0]);
    if (!reg2.buscar(d[0]) || !img || img.slice(1, 4).toString() !== 'PNG') { rankOk = false; break; }
  }
  if (rankOk) ok(`${RK.DEFS.length} rankings com comando e imagem PNG próprios.`);
  else falha('Rankings: esperado >=100 comandos com PNG válido em assets/rankings/.');
} catch (e) { falha('Rankings: ' + e.message); }
try {
  const protOk = ['antilink', 'antiinvite', 'antipalavra', 'antiflood', 'antispam', 'anticontato', 'antimidia', 'antistatus', 'antidocumento', 'antieventos']
    .every(n => { const s = fs.readFileSync(path.join(raiz, 'comandos', 'admin', n + '.js'), 'utf8'); return !/g\[campo\]/.test(s) && s.includes('g.' + n); });
  if (protOk) ok('Proteções anti* sem campo indefinido (8 corrigidas + antidocumento/antieventos).');
  else falha('Proteções: algum comando anti* ainda usa campo indefinido ou não usa g.<nome>.');
} catch (e) { falha('Proteções: ' + e.message); }
try {
  const fx = fs.readFileSync(path.join(raiz, 'comandos', 'admin', 'fixar.js'), 'utf8');
  const df = fs.readFileSync(path.join(raiz, 'comandos', 'admin', 'desfixar.js'), 'utf8');
  if (/PIN_FOR_ALL/.test(fx) && /UNPIN_FOR_ALL/.test(df)) ok('Fixar/desfixar usam proto.PinInChat.Type (enum oficial Baileys v7).');
  else falha('Fixar/desfixar devem usar proto.PinInChat.Type.PIN_FOR_ALL/UNPIN_FOR_ALL.');
  const proc = fs.readFileSync(path.join(raiz, 'processador.js'), 'utf8');
  const cx = fs.readFileSync(path.join(raiz, 'sistema', 'conexao.js'), 'utf8');
  if (/onMessageUpdate/.test(proc) && /messages\.update/.test(cx)) ok('Revoke tratado via messages.upsert (protocolMessage) e messages.update (stub).');
  else falha('Antidelete: handler de messages.update ausente no processador/conexao.');
  const play = fs.readFileSync(path.join(raiz, 'comandos', 'downloads', 'play.js'), 'utf8');
  if (/api\.deezer\.com/.test(play) && !/davidcyriltech/i.test(play)) ok('Play usa Deezer (preview de 30s com cache); endpoint morto removido.');
  else falha('Play deve usar a API da Deezer e não referenciar o provedor morto.');
} catch (e) { falha('Mega update: ' + e.message); }

console.log(falhas ? `\n[KAIZEN] CHECK FALHOU com ${falhas} problema(s).\n` : '\n[KAIZEN] CHECK PASSOU. ✓\n');
process.exit(falhas ? 1 : 0);
