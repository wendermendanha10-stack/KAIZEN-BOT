'use strict';
module.exports = { name: 'rankempatico', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankempatico'); } };
