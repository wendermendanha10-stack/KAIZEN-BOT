'use strict';
module.exports = { name: 'rankfantasma', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankfantasma'); } };
