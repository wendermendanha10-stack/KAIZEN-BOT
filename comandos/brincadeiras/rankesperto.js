'use strict';
module.exports = { name: 'rankesperto', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankesperto'); } };
