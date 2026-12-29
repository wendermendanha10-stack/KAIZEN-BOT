'use strict';
module.exports = { name: 'delpalavra', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const I = require('../../sistema/identidade');
if (!ctx.argsText) return ctx.reply(cartao('DELPALAVRA', ['Uso: ' + ctx.prefix + 'delpalavra <palavra>'])); const ok = P.delPalavra(ctx.chatJid, ctx.argsText); await ctx.reply(cartao(ok ? 'PALAVRA REMOVIDA' : 'ERROR', [ok ? '𖦹 ' + ctx.argsText : 'Palavra não encontrada.']));
} };
