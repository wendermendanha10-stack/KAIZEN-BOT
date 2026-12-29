'use strict';
module.exports = { name: 'limparadv', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const I = require('../../sistema/identidade');
const alvo = ctx.mentionedJid || ctx.quotedSenderJid; if (!alvo) return ctx.reply(cartao('LIMPARADV', ['Marque ou responda a um membro.'])); P.limparAdv(ctx.chatJid, alvo); await ctx.reply(cartao('ADVS LIMPAS', ['𖦹 Membro: ' + alvo]));
} };
