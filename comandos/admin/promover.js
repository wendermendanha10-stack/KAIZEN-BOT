'use strict';
module.exports = { name: 'promover', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const I = require('../../sistema/identidade');
const alvo = ctx.mentionedJid || ctx.quotedSenderJid; if (!alvo) return ctx.reply(cartao('PROMOVER', ['Marque ou responda a um membro.'])); try { await ctx.sock.groupParticipantsUpdate(ctx.chatJid, [alvo], 'promote'); await ctx.reply(cartao('PROMOTED', ['𖦹 Membro promovido a administrador.'])); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }
} };
