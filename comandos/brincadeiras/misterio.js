'use strict';
// Medidor MISTERIO — motor único (sistema/brincadeiras/motor.js): sem @ mede você; com @pessoa mede a pessoa. Menção real + gráfico Kaizen.
const motor = require('../../sistema/brincadeiras/motor');
const def = require('../../sistema/brincadeiras/medidores').POR_NOME['misterio'];
module.exports = { name: 'misterio', aliases: [], category: 'brincadeiras', subcategoria: 'medidores', execute: async (ctx) => motor.executarMedidor(ctx, def) };
