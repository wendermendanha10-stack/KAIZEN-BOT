'use strict';
module.exports = { name: 'rankelegante', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankelegante'); } };
