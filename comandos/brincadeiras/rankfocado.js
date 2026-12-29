'use strict';
module.exports = { name: 'rankfocado', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankfocado'); } };
