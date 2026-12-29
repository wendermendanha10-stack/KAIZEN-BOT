'use strict';
module.exports = { name: 'limparcache', aliases: [], category: 'dono', ownerOnly: true, execute: async (ctx) => {
  const { limparCache } = require('../../sistema/midia');
  limparCache(0);
  await ctx.reply('『 改 善 』 K A I Z E N\n\n𖦹 CACHE CLEANED\n\nCache limpo com sucesso.\n\n改善は無限。');
} };
