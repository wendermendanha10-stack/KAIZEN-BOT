'use strict';
module.exports = { name: 'rankromantico', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankromantico'); } };
