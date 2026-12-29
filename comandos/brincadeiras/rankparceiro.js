'use strict';
module.exports = { name: 'rankparceiro', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankparceiro'); } };
