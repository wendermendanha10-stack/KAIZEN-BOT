'use strict';
// Medidor AMIZADE — motor único (sistema/brincadeiras/motor.js): sem @ mede você; com @pessoa mede a pessoa. Menção real + gráfico Kaizen.
const motor = require('../../sistema/brincadeiras/motor');
const def = require('../../sistema/brincadeiras/medidores').POR_NOME['amizade'];
module.exports = { name: 'amizade', aliases: [], category: 'brincadeiras', subcategoria: 'medidores', execute: async (ctx) => motor.executarMedidor(ctx, def) };
