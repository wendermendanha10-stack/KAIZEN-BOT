'use strict';
module.exports = { name: 'rankmisterioso', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankmisterioso'); } };
