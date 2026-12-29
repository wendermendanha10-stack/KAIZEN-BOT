'use strict';
module.exports = { name: 'ranksaudavel', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'ranksaudavel'); } };
