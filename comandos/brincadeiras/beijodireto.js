'use strict';
// Acao entre membros BEIJO DO GRUPO — motor unico em sistema/brincadeiras/motor.js.
const motor = require('../../sistema/brincadeiras/motor');
const def = require('../../sistema/brincadeiras/acoes').POR_NOME['beijodireto'];
module.exports = { name: 'beijodireto', aliases: [], category: 'brincadeiras', subcategoria: 'acoes', execute: async (ctx) => motor.executarAcao(ctx, def) };
