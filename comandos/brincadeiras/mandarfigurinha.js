'use strict';
// Ação MANDARFIGURINHA — motor único (sistema/brincadeiras/motor.js): autor + parceiro reais, menção real + cena temática.
const motor = require('../../sistema/brincadeiras/motor');
const def = require('../../sistema/brincadeiras/acoes').POR_NOME['mandarfigurinha'];
module.exports = { name: 'mandarfigurinha', aliases: [], category: 'brincadeiras', subcategoria: 'acoes', execute: async (ctx) => motor.executarAcao(ctx, def) };
