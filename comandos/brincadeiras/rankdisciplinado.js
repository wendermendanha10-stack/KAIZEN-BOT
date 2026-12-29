'use strict';
module.exports = { name: 'rankdisciplinado', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankdisciplinado'); } };
