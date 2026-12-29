'use strict';
module.exports = { name: 'rankmonstro', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankmonstro'); } };
