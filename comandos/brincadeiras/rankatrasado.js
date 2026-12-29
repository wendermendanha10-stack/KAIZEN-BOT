'use strict';
module.exports = { name: 'rankatrasado', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankatrasado'); } };
