'use strict';
module.exports = { name: 'rankchef', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankchef'); } };
