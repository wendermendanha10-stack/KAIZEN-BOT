'use strict';
module.exports = { name: 'rankotaku', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankotaku'); } };
