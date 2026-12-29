'use strict';
module.exports = { name: 'rankgamer', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankgamer'); } };
