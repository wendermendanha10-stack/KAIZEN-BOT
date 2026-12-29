'use strict';
module.exports = { name: 'ranksumido', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'ranksumido'); } };
