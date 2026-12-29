'use strict';
module.exports = { name: 'rankazarado', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankazarado'); } };
