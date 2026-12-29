'use strict';
module.exports = { name: 'ranklider', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'ranklider'); } };
