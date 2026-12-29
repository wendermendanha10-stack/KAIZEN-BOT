'use strict';
module.exports = { name: 'rankveloz', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankveloz'); } };
