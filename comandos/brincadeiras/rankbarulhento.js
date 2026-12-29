'use strict';
module.exports = { name: 'rankbarulhento', aliases: [], category: 'brincadeiras', subcategoria: 'rankings', execute: async (ctx) => { await require('../../sistema/rankings').executarRanking(ctx, 'rankbarulhento'); } };
