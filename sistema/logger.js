'use strict';
const fs = require('fs');
const path = require('path');
const LOG_DIR = path.join(__dirname, '..', 'logs');
const LOG_FILE = path.join(LOG_DIR, 'kaizen.log');
const C = { reset: '\x1b[0m', cyan: '\x1b[36m', green: '\x1b[32m', yellow: '\x1b[33m', red: '\x1b[31m', dim: '\x1b[2m', magenta: '\x1b[35m' };
function hora(d = new Date()) { return d.toTimeString().slice(0, 8); }
function gravar(nivel, titulo, linhas = []) {
  const texto = linhas.map(l => `𖦹 ${l}`).join('\n');
  const cor = nivel === 'ERROR' ? C.red : nivel === 'SUCCESS' ? C.green : nivel === 'WARN' ? C.yellow : C.cyan;
  console.log(`\n${C.magenta}『 改 善 』 K A I Z E N${C.reset}\n[${hora()}] ${cor}${titulo}${C.reset}${texto ? '\n' + texto : ''}`);
  try {
    fs.mkdirSync(LOG_DIR, { recursive: true });
    fs.appendFileSync(LOG_FILE, `[${new Date().toISOString()}] ${titulo} ${linhas.join(' | ')}\n`);
  } catch {}
}
function mensagemRecebida(info) {
  gravar('INFO', 'MESSAGE RECEIVED', [
    `Nick   : ${info.pushname || '-'}`,
    `Number : ${info.numero || '-'}`,
    `Group  : ${info.grupo || 'Privado'}`,
    `Type   : ${info.tipo || 'Text'}`
  ]);
}
function comandoIdentificado(cmd, args) {
  gravar('INFO', 'COMMAND IDENTIFIED', [`Command : ${cmd}`, `Request : ${String(args || '').slice(0, 120)}`, 'Status  : PROCESSING']);
}
function comandoProcessado(cmd, ok, detalhe) {
  gravar(ok ? 'SUCCESS' : 'ERROR', 'COMMAND PROCESSED', [`Command : ${cmd}`, `Status  : ${ok ? 'SUCCESS' : 'FAILED'}`, ...(detalhe ? [`Detail  : ${detalhe}`] : [])]);
}
module.exports = { gravar, mensagemRecebida, comandoIdentificado, comandoProcessado, hora };
