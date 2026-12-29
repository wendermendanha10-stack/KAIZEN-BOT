'use strict';
// Ação CONTARPIADA — motor único (sistema/brincadeiras/motor.js): autor + parceiro reais, menção real + cena temática.
const motor = require('../../sistema/brincadeiras/motor');
const def = require('../../sistema/brincadeiras/acoes').POR_NOME['contarpiada'];
module.exports = { name: 'contarpiada', aliases: [], category: 'brincadeiras', subcategoria: 'acoes', execute: async (ctx) => motor.executarAcao(ctx, def) };
