'use strict';
module.exports = { name: 'rankglamour', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankglamour'); } };
