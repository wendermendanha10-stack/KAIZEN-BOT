'use strict';
module.exports = { name: 'rankrico', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankrico'); } };
