'use strict';
// Acao entre membros CONVITE DO GRUPO — motor unico em sistema/brincadeiras/motor.js.
const motor = require('../../sistema/brincadeiras/motor');
const def = require('../../sistema/brincadeiras/acoes').POR_NOME['convidardireto'];
module.exports = { name: 'convidardireto', aliases: [], category: 'brincadeiras', subcategoria: 'acoes', execute: async (ctx) => motor.executarAcao(ctx, def) };
