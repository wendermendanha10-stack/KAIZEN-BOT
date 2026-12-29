'use strict';
module.exports = { name: 'addprefix', aliases: [], category: 'dono', ownerOnly: true, execute: async (ctx) => {
  const P = require('../../sistema/prefix');
  const { cartao } = require('../../sistema/identidade-visual');
  const novo = ctx.args[0]; if (!novo) return ctx.reply(cartao('ADD PREFIX', ['Uso: ' + ctx.prefix + 'addprefix <prefixo>'])); const r = P.adicionar(novo); await ctx.reply(r.ok ? cartao('PREFIX ADDED', ['𖦹 Prefixo : ' + novo, '𖦹 Lista : ' + P.listar().join(' ')]) : cartao('ERROR', [r.erro]));
} };
