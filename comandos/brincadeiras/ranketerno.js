'use strict';
module.exports = { name: 'ranketerno', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'ranketerno'); } };
