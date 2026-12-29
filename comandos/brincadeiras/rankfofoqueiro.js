'use strict';
module.exports = { name: 'rankfofoqueiro', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankfofoqueiro'); } };
