'use strict';
module.exports = { name: 'rankcorno', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankcorno'); } };
