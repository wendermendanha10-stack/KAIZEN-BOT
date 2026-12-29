'use strict';
module.exports = { name: 'rankpobre', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankpobre'); } };
