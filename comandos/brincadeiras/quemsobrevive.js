'use strict';
// Acao entre membros QUEM SOBREVIVERIA? — motor unico em sistema/brincadeiras/motor.js.
const motor = require('../../sistema/brincadeiras/motor');
const def = require('../../sistema/brincadeiras/acoes').POR_NOME['quemsobrevive'];
module.exports = { name: 'quemsobrevive', aliases: [], category: 'brincadeiras', subcategoria: 'acoes', execute: async (ctx) => motor.executarAcao(ctx, def) };
