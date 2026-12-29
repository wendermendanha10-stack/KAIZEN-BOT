'use strict';
module.exports = { name: 'rankdorminhoco', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankdorminhoco'); } };
