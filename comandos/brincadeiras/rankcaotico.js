'use strict';
module.exports = { name: 'rankcaotico', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankcaotico'); } };
