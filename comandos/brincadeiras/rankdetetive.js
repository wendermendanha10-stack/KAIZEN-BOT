'use strict';
module.exports = { name: 'rankdetetive', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankdetetive'); } };
