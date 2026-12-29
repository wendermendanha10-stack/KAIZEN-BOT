'use strict';
module.exports = { name: 'rankinvestidor', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankinvestidor'); } };
