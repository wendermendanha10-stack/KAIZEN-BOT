'use strict';
module.exports = { name: 'rankcurioso', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankcurioso'); } };
