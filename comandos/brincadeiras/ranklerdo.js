'use strict';
module.exports = { name: 'ranklerdo', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'ranklerdo'); } };
