'use strict';
module.exports = { name: 'rankhumilde', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankhumilde'); } };
