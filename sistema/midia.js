'use strict';
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');
const CACHE = path.join(__dirname, '..', 'cache');
function ffmpegBin() {
  // Causa do falso "FFmpeg AUSENTE": require('ffmpeg-static') devolve um
  // caminho mesmo quando o binario nao foi baixado (install.js falhou no
  // Pterodactyl/Termux). So usar o caminho do pacote se o arquivo existir;
  // senao cai para o `ffmpeg` do sistema. Diagnostico completo em
  // ffmpegDiagnostico() (pacote x arquivo x permissao x execucao real).
  try {
    const p = require('ffmpeg-static');
    if (p && fs.existsSync(p)) return p;
  } catch {}
  return 'ffmpeg';
}
function ffmpegDiagnostico() {
  const { execFileSync } = require('child_process');
  let caminho = null;
  try { caminho = require('ffmpeg-static'); } catch {}
  const existe = Boolean(caminho && fs.existsSync(caminho));
  let executavel = false;
  if (existe) { try { fs.accessSync(caminho, fs.constants.X_OK); executavel = true; } catch {} }
  const bin = ffmpegBin();
  let executa = false, versao = null;
  try {
    const out = execFileSync(bin, ['-version'], { encoding: 'utf8', timeout: 5000 });
    executa = true; versao = (String(out).split('\n')[0] || '').trim() || null;
  } catch {}
  return { pacoteInstalado: Boolean(caminho), caminho, existe, executavel, bin, executa, versao, ok: executa };
}
function rodar(args, timeoutMs = 60000) {
  return new Promise((res, rej) => execFile(ffmpegBin(), args, { timeout: timeoutMs }, (e, stdout, stderr) => e ? rej(new Error(stderr || e.message)) : res(stdout)));
}
function garantirCache() { fs.mkdirSync(CACHE, { recursive: true }); }
function tmp(prefixo, ext) { garantirCache(); return path.join(CACHE, `${prefixo}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`); }
function limparCache(maxIdadeMs = 10 * 60 * 1000) {
  try {
    for (const f of fs.readdirSync(CACHE)) {
      const p = path.join(CACHE, f);
      try { if (Date.now() - fs.statSync(p).mtimeMs > maxIdadeMs) fs.unlinkSync(p); } catch {}
    }
  } catch {}
}
async function baixarBuffer(sock, msg) {
  const { carregarBaileys } = require('./baileys-loader');
  const B = await carregarBaileys();
  const downloadMediaMessage = B.downloadMediaMessage;
  return downloadMediaMessage(msg, 'buffer', {}, { logger: { info() {}, warn() {}, error() {}, debug() {}, trace() {}, child() { return this; } } });
}
function extrairMensagem(msg) {
  const m = msg.message || {};
  return m.ephemeralMessage?.message || m.viewOnceMessage?.message || m.viewOnceMessageV2?.message || m.documentWithCaptionMessage?.message || m;
}
function textoDaMensagem(msg) {
  const m = extrairMensagem(msg);
  return m.conversation || m.extendedTextMessage?.text || m.imageMessage?.caption || m.videoMessage?.caption || m.documentMessage?.caption || '';
}
function citadaContexto(msg) {
  const m = extrairMensagem(msg);
  return m.extendedTextMessage?.contextInfo || m.imageMessage?.contextInfo || m.videoMessage?.contextInfo || m.documentMessage?.contextInfo || m.audioMessage?.contextInfo || m.stickerMessage?.contextInfo || null;
}
function citada(msg) {
  return citadaContexto(msg)?.quotedMessage || null;
}
function mensagemCitada(msg) {
  const q = citada(msg);
  if (!q) return null;
  // A chave da mensagem CITADA usa participant/stanzaId do contextInfo
  // (autor e id de quem escreveu o original). Antes usava o autor da
  // mensagem atual e id null: downloadMediaMessage/deletar/fixar a
  // mensagem errada falhava silenciosamente (bug do comando s/fixsom).
  const ctx = citadaContexto(msg) || {};
  return { key: { remoteJid: msg.key.remoteJid, participant: ctx.participant || null, participantPn: ctx.participantPn || undefined, id: ctx.stanzaId || null }, message: q };
}
// Chave completa da mensagem respondida/citada (para delete/pin/download).
function chaveCitada(msg) {
  const q = mensagemCitada(msg);
  return q ? q.key : null;
}
async function stickerDeBuffer(buffer, opts = {}) {
  const entrada = tmp('in', opts.video ? '.mp4' : '.png');
  const saida = tmp('out', '.webp');
  fs.writeFileSync(entrada, buffer);
  const vf = opts.efeito || 'scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2,fps=12';
  try {
    if (opts.video) {
      await rodar(['-y', '-i', entrada, '-t', String(opts.duracao || 5), '-vf', vf, '-c:v', 'libwebp', '-lossless', '0', '-compression_level', '6', '-q:v', '50', '-preset', 'picture', '-an', '-vsync', '0', saida]);
    } else {
      await rodar(['-y', '-i', entrada, '-vf', vf.replace(',fps=12', ''), '-c:v', 'libwebp', '-q:v', '70', saida]);
    }
    let buf = fs.readFileSync(saida);
    if (buf.length > 1024 * 1024) {
      // Recomprime com qualidade menor para respeitar 1MB
      const saida2 = tmp('out2', '.webp');
      await rodar(['-y', '-i', saida, '-c:v', 'libwebp', '-q:v', '35', saida2]);
      buf = fs.readFileSync(saida2);
      try { fs.unlinkSync(saida2); } catch {}
    }
    return buf;
  } finally {
    try { fs.unlinkSync(entrada); } catch {}
    try { fs.unlinkSync(saida); } catch {}
    limparCache();
  }
}
async function toMp3(buffer) {
  const entrada = tmp('in', '.bin'); const saida = tmp('out', '.mp3');
  fs.writeFileSync(entrada, buffer);
  try { await rodar(['-y', '-i', entrada, '-vn', '-c:a', 'libmp3lame', '-q:a', '4', saida]); return fs.readFileSync(saida); }
  finally { try { fs.unlinkSync(entrada); } catch {} try { fs.unlinkSync(saida); } catch {} }
}
function metadadosSticker(pack, author) { return { packname: pack, author }; }
module.exports = { ffmpegBin, ffmpegDiagnostico, rodar, tmp, limparCache, baixarBuffer, extrairMensagem, textoDaMensagem, citada, citadaContexto, mensagemCitada, chaveCitada, stickerDeBuffer, toMp3, metadadosSticker, CACHE };
