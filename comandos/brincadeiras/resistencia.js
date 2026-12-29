'use strict';
// Medidor RESISTENCIA — motor único (sistema/brincadeiras/motor.js): sem @ mede você; com @pessoa mede a pessoa. Menção real + gráfico Kaizen.
const motor = require('../../sistema/brincadeiras/motor');
const def = require('../../sistema/brincadeiras/medidores').POR_NOME['resistencia'];
module.exports = { name: 'resistencia', aliases: [], category: 'brincadeiras', subcategoria: 'medidores', execute: async (ctx) => motor.executarMedidor(ctx, def) };
