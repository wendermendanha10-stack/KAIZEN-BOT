'use strict';
module.exports = { name: 'rankdramatico', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankdramatico'); } };
