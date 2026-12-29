'use strict';
module.exports = { name: 'setregras', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const I = require('../../sistema/identidade');
const g = P.grupoCfg(ctx.chatJid); if (!ctx.argsText) return ctx.reply(cartao('SETREGRAS', ['Uso: ' + ctx.prefix + 'setregras <texto>'])); g.regras = ctx.argsText; P.salvarGrupos(); await ctx.reply(cartao('REGRAS UPDATED', ['Regras atualizadas.']));
} };
