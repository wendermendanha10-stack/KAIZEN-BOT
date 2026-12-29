'use strict';
module.exports = { name: 'delprefix', aliases: [], category: 'dono', ownerOnly: true, execute: async (ctx) => {
  const P = require('../../sistema/prefix');
  const { cartao } = require('../../sistema/identidade-visual');
  const alvo = ctx.args[0]; if (!alvo) return ctx.reply(cartao('DEL PREFIX', ['Uso: ' + ctx.prefix + 'delprefix <prefixo>'])); const r = P.remover(alvo); await ctx.reply(r.ok ? cartao('PREFIX REMOVED', ['𖦹 Prefixo : ' + alvo]) : cartao('ERROR', [r.erro]));
} };
