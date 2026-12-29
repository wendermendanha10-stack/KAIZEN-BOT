'use strict';
module.exports = { name: 'rankatento', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankatento'); } };
