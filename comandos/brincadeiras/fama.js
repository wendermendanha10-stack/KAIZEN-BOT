'use strict';
// Medidor FAMA — motor único (sistema/brincadeiras/motor.js): sem @ mede você; com @pessoa mede a pessoa. Menção real + gráfico Kaizen.
const motor = require('../../sistema/brincadeiras/motor');
const def = require('../../sistema/brincadeiras/medidores').POR_NOME['fama'];
module.exports = { name: 'fama', aliases: [], category: 'brincadeiras', subcategoria: 'medidores', execute: async (ctx) => motor.executarMedidor(ctx, def) };
