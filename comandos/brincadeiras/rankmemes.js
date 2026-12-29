'use strict';
module.exports = { name: 'rankmemes', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankmemes'); } };
