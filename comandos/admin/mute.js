'use strict';
module.exports = { name: 'mute', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const I = require('../../sistema/identidade');
const alvo = ctx.mentionedJid || ctx.quotedSenderJid; if (!alvo) return ctx.reply(cartao('MUTE', ['Marque ou responda a um membro.'])); const g = P.grupoCfg(ctx.chatJid); g.muted[alvo] = true; P.salvarGrupos(); await ctx.reply(cartao('MUTED', ['𖦹 Membro silenciado.']));
} };
