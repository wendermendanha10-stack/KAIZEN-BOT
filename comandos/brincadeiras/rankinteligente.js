'use strict';
module.exports = { name: 'rankinteligente', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankinteligente'); } };
