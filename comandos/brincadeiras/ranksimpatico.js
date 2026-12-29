'use strict';
module.exports = { name: 'ranksimpatico', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'ranksimpatico'); } };
