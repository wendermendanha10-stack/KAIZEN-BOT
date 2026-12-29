'use strict';
module.exports = { name: 'rankresenha', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankresenha'); } };
