'use strict';
module.exports = { name: 'rankpersuasivo', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankpersuasivo'); } };
