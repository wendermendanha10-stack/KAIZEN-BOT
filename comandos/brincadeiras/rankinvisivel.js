'use strict';
module.exports = { name: 'rankinvisivel', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankinvisivel'); } };
