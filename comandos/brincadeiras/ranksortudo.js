'use strict';
module.exports = { name: 'ranksortudo', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'ranksortudo'); } };
