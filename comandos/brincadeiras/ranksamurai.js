'use strict';
module.exports = { name: 'ranksamurai', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'ranksamurai'); } };
