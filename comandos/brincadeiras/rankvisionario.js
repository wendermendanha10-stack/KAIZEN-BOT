'use strict';
module.exports = { name: 'rankvisionario', aliases: [], category: 'brincadeiras', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankvisionario'); } };
