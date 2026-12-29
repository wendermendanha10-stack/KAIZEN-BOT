'use strict';
module.exports = { name: 'ranksabio', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'ranksabio'); } };
