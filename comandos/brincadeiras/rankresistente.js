'use strict';
module.exports = { name: 'rankresistente', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankresistente'); } };
