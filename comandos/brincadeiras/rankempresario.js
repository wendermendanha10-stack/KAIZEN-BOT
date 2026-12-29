'use strict';
module.exports = { name: 'rankempresario', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankempresario'); } };
