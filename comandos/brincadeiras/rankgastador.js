'use strict';
module.exports = { name: 'rankgastador', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankgastador'); } };
