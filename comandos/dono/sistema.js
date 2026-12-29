'use strict';
module.exports = { name: 'sistema', aliases: [], category: 'dono', ownerOnly: true, execute: async (ctx) => {
  const { cartao } = require('../../sistema/identidade-visual');
  await ctx.reply(cartao('SYSTEM', ['𖦹 Baileys   : Oficial (@whiskeysockets/baileys)', '𖦹 Runtime   : Node ' + process.version, '𖦹 Commands  : ' + ctx.registry.tamanho()]));
} };
