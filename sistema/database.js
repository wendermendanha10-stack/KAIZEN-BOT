'use strict';
const fs = require('fs');
const path = require('path');
function caminho(rel) { return path.join(__dirname, '..', rel); }
function lerJson(rel, padrao) {
  try { const p = caminho(rel); if (!fs.existsSync(p)) return structuredClone(padrao); return JSON.parse(fs.readFileSync(p, 'utf8')); }
  catch { return structuredClone(padrao); }
}
function salvarJson(rel, dados) {
  const p = caminho(rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  const tmp = p + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(dados, null, 2));
  fs.renameSync(tmp, p);
}
function backupArquivo(rel) {
  const p = caminho(rel);
  if (!fs.existsSync(p)) return null;
  const dest = p + '.bak-' + new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(p, dest);
  return dest;
}
// Loja em memória sincronizada com JSON (config/*.json)
class LojaJson {
  constructor(rel, padrao) { this.rel = rel; this.dados = lerJson(rel, padrao); }
  salvar() { salvarJson(this.rel, this.dados); }
  recarregar() { this.dados = lerJson(this.rel, this.dados); }
}
module.exports = { lerJson, salvarJson, backupArquivo, LojaJson, caminho };
