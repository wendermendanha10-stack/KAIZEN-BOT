'use strict';
// Medidor MEDIDOR DE PARCERIA — motor unico em sistema/brincadeiras/motor.js (sem @ mede voce; com @pessoa mede a pessoa).
const motor = require('../../sistema/brincadeiras/motor');
const def = require('../../sistema/brincadeiras/medidores').POR_NOME['parceria2x'];
module.exports = { name: 'parceria2x', aliases: [], category: 'brincadeiras', subcategoria: 'medidores', execute: async (ctx) => motor.executarMedidor(ctx, def) };
