'use strict';
module.exports = { name: 'rankpescador', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankpescador'); } };
