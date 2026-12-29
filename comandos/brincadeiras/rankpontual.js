'use strict';
module.exports = { name: 'rankpontual', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankpontual'); } };
