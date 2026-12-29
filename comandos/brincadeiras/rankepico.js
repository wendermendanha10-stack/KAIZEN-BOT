'use strict';
module.exports = { name: 'rankepico', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankepico'); } };
