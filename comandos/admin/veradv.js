'use strict';
module.exports = { name: 'veradv', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const I = require('../../sistema/identidade');
const alvo = ctx.mentionedJid || ctx.quotedSenderJid; if (!alvo) return ctx.reply(cartao('VERADV', ['Marque ou responda a um membro.'])); const r = P.verAdv(ctx.chatJid, alvo); await ctx.reply(cartao('ADVERTÊNCIAS', ['𖦹 Membro: ' + alvo, '𖦹 Total : ' + r.count]));
} };
