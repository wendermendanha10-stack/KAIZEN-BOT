'use strict';
module.exports = { name: 'status', aliases: [], category: 'dono', ownerOnly: true, execute: async (ctx) => {
  const { cartao } = require('../../sistema/identidade-visual');
  const up = Math.floor((Date.now() - global.__kaizenStart) / 1000);
  await ctx.reply(cartao('SYSTEM STATUS', [
    '𖦹 Uptime    : ' + Math.floor(up/3600) + 'h ' + Math.floor(up%3600/60) + 'm',
    '𖦹 Commands  : ' + ctx.registry.tamanho(),
    '𖦹 Node      : ' + process.version,
    '𖦹 Memory    : ' + Math.round(process.memoryUsage().rss/1048576) + ' MB',
    '𖦹 Platform  : ' + process.platform
  ]));
} };
