'use strict';
module.exports = { name: 'rankpopular', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankpopular'); } };
