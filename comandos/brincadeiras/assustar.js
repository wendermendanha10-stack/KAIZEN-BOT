'use strict';
// Ação ASSUSTAR — motor único (sistema/brincadeiras/motor.js): autor + parceiro reais, menção real + cena temática.
const motor = require('../../sistema/brincadeiras/motor');
const def = require('../../sistema/brincadeiras/acoes').POR_NOME['assustar'];
module.exports = { name: 'assustar', aliases: [], category: 'brincadeiras', subcategoria: 'acoes', execute: async (ctx) => motor.executarAcao(ctx, def) };
