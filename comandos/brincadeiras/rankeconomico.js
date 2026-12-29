'use strict';
module.exports = { name: 'rankeconomico', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankeconomico'); } };
