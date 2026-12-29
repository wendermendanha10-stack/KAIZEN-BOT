'use strict';
module.exports = { name: 'rankcacador', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankcacador'); } };
