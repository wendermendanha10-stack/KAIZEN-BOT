'use strict';
module.exports = { name: 'marcadm', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const I = require('../../sistema/identidade');
try { const meta = await ctx.sock.groupMetadata(ctx.chatJid); const admins = (meta.participants || []).filter(p => p.admin); const mentions = admins.map(p => p.id || p.lid || p.phoneNumber).filter(Boolean); const txt = '『 改 善 』 K A I Z E N\n\n𖦹 MARCAR ADMINS\n\n' + admins.map(p => I.rotuloUsuario(p.id || p.lid || p.phoneNumber, p)).join(' ') + '\n\n改善は無限。'; await ctx.sock.sendMessage(ctx.chatJid, { text: txt, mentions }); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }
} };
