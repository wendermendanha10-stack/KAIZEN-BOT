'use strict';
module.exports = { name: 'rebaixar', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const I = require('../../sistema/identidade');
const alvo = ctx.mentionedJid || ctx.quotedSenderJid; if (!alvo) return ctx.reply(cartao('REBAIXAR', ['Marque ou responda a um membro.'])); try { await ctx.sock.groupParticipantsUpdate(ctx.chatJid, [alvo], 'demote'); await ctx.reply(cartao('DEMOTED', ['𖦹 Membro rebaixado.'])); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }
} };
