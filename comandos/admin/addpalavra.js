'use strict';
module.exports = { name: 'addpalavra', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const I = require('../../sistema/identidade');
if (!ctx.argsText) return ctx.reply(cartao('ADDPALAVRA', ['Uso: ' + ctx.prefix + 'addpalavra <palavra>'])); P.addPalavra(ctx.chatJid, ctx.argsText); await ctx.reply(cartao('PALAVRA ADICIONADA', ['𖦹 Palavra: ' + ctx.argsText]));
} };
