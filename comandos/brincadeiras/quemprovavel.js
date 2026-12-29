'use strict';
// Acao entre membros QUEM É MAIS PROVÁVEL? — motor unico em sistema/brincadeiras/motor.js.
const motor = require('../../sistema/brincadeiras/motor');
const def = require('../../sistema/brincadeiras/acoes').POR_NOME['quemprovavel'];
module.exports = { name: 'quemprovavel', aliases: [], category: 'brincadeiras', subcategoria: 'acoes', execute: async (ctx) => motor.executarAcao(ctx, def) };
