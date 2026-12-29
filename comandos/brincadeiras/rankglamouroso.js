'use strict';
module.exports = { name: 'rankglamouroso', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankglamouroso'); } };
