'use strict';
module.exports = { name: 'rankhonesto', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankhonesto'); } };
