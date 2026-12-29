'use strict';
module.exports = { name: 'rankgladiador', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankgladiador'); } };
