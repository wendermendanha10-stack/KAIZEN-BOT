'use strict';
module.exports = { name: 'rankinfluente', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankinfluente'); } };
