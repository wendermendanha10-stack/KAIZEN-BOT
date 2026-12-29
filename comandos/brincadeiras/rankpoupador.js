'use strict';
module.exports = { name: 'rankpoupador', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankpoupador'); } };
