'use strict';
module.exports = { name: 'ranksupremo', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'ranksupremo'); } };
