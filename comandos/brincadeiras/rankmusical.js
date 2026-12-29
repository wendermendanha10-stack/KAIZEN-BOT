'use strict';
module.exports = { name: 'rankmusical', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankmusical'); } };
