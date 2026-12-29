'use strict';
module.exports = { name: 'rankdeterminado', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankdeterminado'); } };
