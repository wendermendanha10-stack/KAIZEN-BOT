'use strict';
/**
 * Loader do Baileys 7.x (ESM-only) a partir de CommonJS.
 * O projeto inteiro continua CommonJS; apenas o Baileys é carregado
 * via import() dinâmico, conforme o guia oficial de migração:
 * https://baileys.wiki/migration/v7
 * O namespace ESM é read-only, então montamos um objeto novo.
 */
let cache = null;
let promessa = null;
async function carregarBaileys() {
  if (cache) return cache;
  if (!promessa) {
    promessa = import('@whiskeysockets/baileys')
      .then(m => {
        cache = { ...m, makeWASocket: m.default || m.makeWASocket };
        return cache;
      })
      .catch(e => { promessa = null; throw new Error('Falha ao carregar o Baileys 7 (rode npm install): ' + e.message); });
  }
  return promessa;
}
module.exports = { carregarBaileys };
