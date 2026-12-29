'use strict';
module.exports = { name: 'limparpalavras', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const I = require('../../sistema/identidade');
P.limparPalavras(ctx.chatJid); await ctx.reply(cartao('PALAVRAS LIMPAS', ['Lista do grupo limpa.']));
} };
