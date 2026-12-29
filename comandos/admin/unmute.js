'use strict';
module.exports = { name: 'unmute', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const I = require('../../sistema/identidade');
const alvo = ctx.mentionedJid || ctx.quotedSenderJid; if (!alvo) return ctx.reply(cartao('UNMUTE', ['Marque ou responda a um membro.'])); const g = P.grupoCfg(ctx.chatJid); delete g.muted[alvo]; P.salvarGrupos(); await ctx.reply(cartao('UNMUTED', ['𖦹 Membro liberado.']));
} };
