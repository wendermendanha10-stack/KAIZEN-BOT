'use strict';
module.exports = { name: 'rankbagunceiro', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankbagunceiro'); } };
