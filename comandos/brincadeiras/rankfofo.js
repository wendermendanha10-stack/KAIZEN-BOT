'use strict';
module.exports = { name: 'rankfofo', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankfofo'); } };
