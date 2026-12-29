'use strict';
module.exports = { name: 'listprefix', aliases: [], category: 'dono', ownerOnly: true, execute: async (ctx) => {
  const P = require('../../sistema/prefix');
  const { cartao } = require('../../sistema/identidade-visual');
  await ctx.reply(cartao('PREFIX LIST', P.listar().map(p => '𖦹 ' + p)));
} };
