'use strict';
module.exports = { name: 'ranksobrevivente', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'ranksobrevivente'); } };
