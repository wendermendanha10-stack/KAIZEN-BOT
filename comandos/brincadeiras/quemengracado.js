'use strict';
// Acao entre membros QUEM É MAIS ENGRAÇADO? — motor unico em sistema/brincadeiras/motor.js.
const motor = require('../../sistema/brincadeiras/motor');
const def = require('../../sistema/brincadeiras/acoes').POR_NOME['quemengracado'];
module.exports = { name: 'quemengracado', aliases: [], category: 'brincadeiras', subcategoria: 'acoes', execute: async (ctx) => motor.executarAcao(ctx, def) };
