'use strict';
module.exports = { name: 'rankesquecido', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankesquecido'); } };
