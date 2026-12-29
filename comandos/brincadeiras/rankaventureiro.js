'use strict';
module.exports = { name: 'rankaventureiro', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankaventureiro'); } };
