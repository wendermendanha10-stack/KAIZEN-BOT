'use strict';
module.exports = { name: 'resetlink', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const I = require('../../sistema/identidade');
try { await ctx.sock.groupRevokeInvite(ctx.chatJid); const code = await ctx.sock.groupInviteCode(ctx.chatJid); await ctx.reply(cartao('LINK RESET', ['𖦹 Novo link: https://chat.whatsapp.com/' + code])); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }
} };
