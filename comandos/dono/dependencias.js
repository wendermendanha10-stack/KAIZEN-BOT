'use strict';
/**
 * dependencias — relatorio REAL de dependencias (exclusivo do dono).
 * Diferencia, sem falsos positivos:
 *  1) dependencia npm instalada (com versao instalada vs faixa do package.json)
 *  2) dependencia npm ausente
 *  3) dependencia instalada com versao FORA da faixa declarada
 *  4) ferramenta externa (FFmpeg): pacote instalado? binario existe?
 *     executavel? executa de verdade (-version)? caminho usado?
 *  5) Node.js vs engines.node
 * O botao "BAIXAR DEPENDENCIAS" instala SOMENTE pacotes npm ausentes desta
 * lista pre-definida (package.json), com nomes validados — nunca comando
 * arbitrario vindo do WhatsApp. FFmpeg NUNCA e marcado ausente so porque o
 * comando global `ffmpeg` nao existe: vale o binario do ffmpeg-static.
 * Causa do falso "FFmpeg AUSENTE" (corrigida): o caminho retornado pelo
 * ffmpeg-static era usado sem conferir existencia; quando o install.js do
 * pacote falhava (ex.: Termux/Pterodactyl sem download), o arquivo nao
 * existia e a execucao falhava. Agora ffmpegBin() so retorna o caminho do
 * pacote se o arquivo existir, e o diagnostico mostra cada etapa.
 */
const fs = require('fs');
const path = require('path');
const RAIZ = path.join(__dirname, '..', '..');
let instalando = false;

function lerPkg() {
  try { return JSON.parse(fs.readFileSync(path.join(RAIZ, 'package.json'), 'utf8')); }
  catch { return { dependencies: {}, engines: {} }; }
}
function versaoInstalada(nome) {
  try { return require(path.join(RAIZ, 'node_modules', nome, 'package.json')).version || '-'; }
  catch { return null; }
}
function nomeValido(nome) {
  return /^(@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/i.test(String(nome || ''));
}
function compararVersao(inst, faixa) {
  // semver minimo p/ ^X.Y.Z e >=X.Y.Z (suficiente p/ o manifesto do projeto)
  const m = String(faixa || '').match(/([\^>=~]*)\s*(\d+)\.(\d+)\.(\d+)/);
  const v = String(inst || '').match(/(\d+)\.(\d+)\.(\d+)/);
  if (!m || !v) return 'ok';
  const req = [+m[2], +m[3], +m[4]], cur = [+v[1], +v[2], +v[3]];
  const cmp = (a, b) => { for (let i = 0; i < 3; i++) { if (a[i] !== b[i]) return a[i] - b[i]; } return 0; };
  if (m[1].includes('^')) {
    if (req[0] > 0) return cur[0] === req[0] && cmp(cur, req) >= 0 ? 'ok' : 'incompativel';
    return cmp(cur, req) >= 0 ? 'ok' : 'incompativel';
  }
  if (m[1].includes('>=')) return cmp(cur, req) >= 0 ? 'ok' : 'incompativel';
  return 'ok';
}
function verificar() {
  const pkg = lerPkg();
  const deps = pkg.dependencies || {};
  const linhas = [];
  const faltando = [];
  const incompativeis = [];
  for (const [nome, faixa] of Object.entries(deps)) {
    const inst = versaoInstalada(nome);
    if (!inst) {
      linhas.push(`𖦹 ${nome}: AUSENTE (requerida ${faixa}) ❌`);
      if (nomeValido(nome)) faltando.push(nome);
    } else if (compararVersao(inst, faixa) !== 'ok') {
      linhas.push(`𖦹 ${nome}: instalada ${inst} — FORA da faixa ${faixa} ⚠️`);
      incompativeis.push(nome);
    } else {
      linhas.push(`𖦹 ${nome}: instalada ${inst} (requerida ${faixa}) ✓`);
    }
  }
  // Ferramenta externa: FFmpeg com diagnostico em etapas (nunca confunde
  // "comando global ffmpeg ausente" com "ffmpeg-static quebrado").
  let diag = null;
  try { diag = require('../../sistema/midia').ffmpegDiagnostico(); } catch {}
  let ffmpegOk = false;
  if (diag) {
    ffmpegOk = diag.ok;
    if (diag.ok) {
      linhas.push(`𖦹 FFmpeg: OK via ${diag.bin === diag.caminho ? 'ffmpeg-static' : 'ffmpeg do sistema'}${diag.versao ? ' — ' + diag.versao.split(' ')[0] + ' ' + (diag.versao.split(' ')[2] || '') : ''} ✓`);
    } else if (!diag.pacoteInstalado) {
      linhas.push('𖦹 FFmpeg: pacote ffmpeg-static AUSENTE ❌ (rode npm install)');
    } else if (!diag.existe) {
      linhas.push(`𖦹 FFmpeg: pacote instalado, mas o binário NÃO existe em ${diag.caminho} ❌ (o download do ffmpeg-static falhou — rode npm install de novo; no Termux: pkg install ffmpeg)`);
    } else if (!diag.executavel) {
      linhas.push(`𖦹 FFmpeg: binário sem permissão de execução em ${diag.caminho} ❌ (chmod +x no arquivo)`);
    } else {
      linhas.push(`𖦹 FFmpeg: binário existe mas não executa (${diag.bin}) ❌ (arquitetura incompatível? rode npm install no servidor)`);
    }
  } else {
    linhas.push('𖦹 FFmpeg: não foi possível diagnosticar ⚠️');
  }
  const nodeReq = (pkg.engines && pkg.engines.node) || '>=20';
  const nodeOk = compararVersao(process.version.replace(/^v/, ''), nodeReq) === 'ok';
  linhas.push(`𖦹 Node.js: ${process.version} (requerido: ${nodeReq}) ${nodeOk ? '✓' : '⚠️ versão fora do requerido'}`);
  return { linhas, faltando, incompativeis, ffmpegOk, diag };
}
async function instalarFaltando(ctx) {
  if (instalando) return ctx.reply('Instalação já em andamento. Aguarde concluir.');
  const { faltando } = verificar();
  if (!faltando.length) return ctx.reply('Nenhuma dependência npm ausente. Sistema completo.');
  instalando = true;
  try {
    const { execFile } = require('child_process');
    await ctx.reply(`Instalando dependências ausentes: ${faltando.join(', ')}`);
    await new Promise((resolve, reject) => {
      execFile('npm', ['install', '--ignore-scripts=false', '--', ...faltando], { cwd: RAIZ, timeout: 10 * 60 * 1000, maxBuffer: 10 * 1024 * 1024 }, (e, stdout, stderr) => {
        if (e) reject(new Error(String(stderr || e.message).slice(-800)));
        else resolve(stdout);
      });
    });
    const depois = verificar();
    return ctx.reply(depois.faltando.length
      ? `Instalação concluída com pendências: ${depois.faltando.join(', ')}`
      : 'Dependências instaladas. Reinicie o bot para aplicar.');
  } catch (e) {
    return ctx.reply('Falha na instalação: ' + String(e.message || e).slice(0, 400));
  } finally {
    instalando = false;
  }
}
module.exports = {
  name: 'dependencias',
  aliases: ['deps', 'dependencia'],
  category: 'dono',
  ownerOnly: true,
  _verificar: verificar,
  _instalarFaltando: instalarFaltando,
  _nomeValido: nomeValido,
  _compararVersao: compararVersao,
  execute: async (ctx) => {
    const { cartao, enviarComBotoes } = require('../../sistema/identidade-visual');
    const { linhas, faltando } = verificar();
    const texto = cartao('DEPENDÊNCIAS', linhas.length ? linhas : ['Nenhuma dependência declarada.']);
    if (!faltando.length) return ctx.reply(texto);
    const ok = await enviarComBotoes(ctx.sock, ctx.chatJid, texto + '\n\nHá dependências ausentes. Toque no botão para instalar somente as faltantes.', [
      { id: 'deps:instalar', text: '📥 BAIXAR DEPENDÊNCIAS' }
    ], { imagem: false });
    if (!ok) await ctx.reply(texto + `\n\nPara instalar: ${ctx.prefix}baixardeps`);
  }
};
