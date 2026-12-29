'use strict';
module.exports = { name: 'dv', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const I = require('../../sistema/identidade');
const alvo = ctx.mentionedJid || ctx.quotedSenderJid; if (!alvo) return ctx.reply(cartao('DV', ['Marque ou responda a um membro.'])); const r = P.removerAdv(ctx.chatJid, alvo); await ctx.reply(cartao('ADV REMOVIDA', ['𖦹 Total atual: ' + (r ? r.count : 0)]));
} };
