'use strict';
module.exports = { name: 'setprefix', aliases: [], category: 'dono', ownerOnly: true, execute: async (ctx) => {
  const P = require('../../sistema/prefix');
  const { cartao } = require('../../sistema/identidade-visual');
  const novo = ctx.args[0]; if (!novo) return ctx.reply(cartao('SET PREFIX', ['Uso: ' + ctx.prefix + 'setprefix <prefixo>'])); const r = P.definirLista([novo]); await ctx.reply(r.ok ? cartao('PREFIX UPDATED', ['𖦹 Prefixo : ' + novo]) : cartao('ERROR', [r.erro]));
} };
