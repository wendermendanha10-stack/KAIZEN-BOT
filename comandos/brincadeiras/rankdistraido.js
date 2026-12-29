'use strict';
module.exports = { name: 'rankdistraido', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankdistraido'); } };
