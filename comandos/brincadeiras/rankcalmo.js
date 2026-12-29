'use strict';
module.exports = { name: 'rankcalmo', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankcalmo'); } };
