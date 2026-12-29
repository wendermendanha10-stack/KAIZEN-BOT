'use strict';
module.exports = { name: 'ranklendario', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'ranklendario'); } };
