'use strict';
module.exports = { name: 'reiniciar', aliases: ["restart"], category: 'dono', ownerOnly: true, execute: async (ctx) => {
  await ctx.reply('『 改 善 』 K A I Z E N\n\n𖦹 RESTART\n\nReiniciando o sistema...\n\n改善は無限。');
  setTimeout(() => process.exit(0), 800);
} };
