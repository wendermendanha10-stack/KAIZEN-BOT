'use strict';
module.exports = { name: 'rankmestre', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankmestre'); } };
