'use strict';
module.exports = { name: 'rankdancarino', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankdancarino'); } };
