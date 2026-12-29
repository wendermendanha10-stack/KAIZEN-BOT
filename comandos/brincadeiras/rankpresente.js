'use strict';
module.exports = { name: 'rankpresente', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankpresente'); } };
