'use strict';
module.exports = { name: 'rankcomedia', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankcomedia'); } };
