'use strict';
module.exports = { name: 'rankorganizado', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankorganizado'); } };
