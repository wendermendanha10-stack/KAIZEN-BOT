'use strict';
module.exports = { name: 'rankguerreiro', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankguerreiro'); } };
