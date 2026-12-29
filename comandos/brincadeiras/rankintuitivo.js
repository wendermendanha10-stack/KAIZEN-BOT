'use strict';
module.exports = { name: 'rankintuitivo', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankintuitivo'); } };
