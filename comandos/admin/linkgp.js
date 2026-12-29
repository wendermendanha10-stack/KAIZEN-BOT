'use strict';
module.exports = { name: 'linkgp', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const I = require('../../sistema/identidade');
try { const code = await ctx.sock.groupInviteCode(ctx.chatJid); await ctx.reply(cartao('GROUP LINK', ['𖦹 https://chat.whatsapp.com/' + code])); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }
} };
