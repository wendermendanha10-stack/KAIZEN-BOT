'use strict';
module.exports = { name: 'rankambicioso', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankambicioso'); } };
