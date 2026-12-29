'use strict';
module.exports = { name: 'multiprefix', aliases: [], category: 'dono', ownerOnly: true, execute: async (ctx) => {
  const P = require('../../sistema/prefix');
  const { cartao } = require('../../sistema/identidade-visual');
  const lista = ctx.argsText.split(/\s+/).filter(Boolean); if (!lista.length) return ctx.reply(cartao('MULTI PREFIX', ['Uso: ' + ctx.prefix + 'multiprefix . / !'])); const r = P.definirLista(lista); await ctx.reply(r.ok ? cartao('PREFIXES UPDATED', ['𖦹 Lista : ' + P.listar().join(' ')]) : cartao('ERROR', [r.erro]));
} };
