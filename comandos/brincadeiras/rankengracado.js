'use strict';
module.exports = { name: 'rankengracado', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankengracado'); } };
