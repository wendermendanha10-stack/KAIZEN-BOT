'use strict';
module.exports = { name: 'rankfamoso', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankfamoso'); } };
