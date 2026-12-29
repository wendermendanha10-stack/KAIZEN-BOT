'use strict';
module.exports = { name: 'rankconcentrado', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankconcentrado'); } };
