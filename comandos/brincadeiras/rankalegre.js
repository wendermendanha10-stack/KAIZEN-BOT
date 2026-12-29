'use strict';
module.exports = { name: 'rankalegre', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankalegre'); } };
