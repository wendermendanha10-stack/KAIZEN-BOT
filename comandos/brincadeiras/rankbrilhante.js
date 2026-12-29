'use strict';
module.exports = { name: 'rankbrilhante', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankbrilhante'); } };
