'use strict';
module.exports = { name: 'rankvaidoso', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankvaidoso'); } };
