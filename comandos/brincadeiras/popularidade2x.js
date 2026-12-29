'use strict';
// Medidor MEDIDOR DE POPULARIDADE — motor unico em sistema/brincadeiras/motor.js (sem @ mede voce; com @pessoa mede a pessoa).
const motor = require('../../sistema/brincadeiras/motor');
const def = require('../../sistema/brincadeiras/medidores').POR_NOME['popularidade2x'];
module.exports = { name: 'popularidade2x', aliases: [], category: 'brincadeiras', subcategoria: 'medidores', execute: async (ctx) => motor.executarMedidor(ctx, def) };
