'use strict';
module.exports = { name: 'marcar', aliases: ["marcartodos"], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const I = require('../../sistema/identidade');
try { const meta = await ctx.sock.groupMetadata(ctx.chatJid); const parts = meta.participants || []; const mentions = parts.map(p => p.id || p.lid || p.phoneNumber).filter(Boolean); const rotulos = parts.map(p => I.rotuloUsuario(p.id || p.lid || p.phoneNumber, p)); const txt = '『 改 善 』 K A I Z E N\n\n𖦹 MARCAR TODOS\n\n' + (ctx.argsText || 'Atenção, grupo!') + '\n\n' + rotulos.join(' ') + '\n\n改善は無限。'; await ctx.sock.sendMessage(ctx.chatJid, { text: txt, mentions }); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }
} };
