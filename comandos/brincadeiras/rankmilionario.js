'use strict';
module.exports = { name: 'rankmilionario', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankmilionario'); } };
