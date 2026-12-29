'use strict';
module.exports = { name: 'info', aliases: ["infogp"], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const I = require('../../sistema/identidade');
try { const m = await ctx.sock.groupMetadata(ctx.chatJid); await ctx.reply(cartao('GROUP INFO', ['𖦹 Nome      : ' + m.subject, '𖦹 Membros   : ' + m.participants.length, '𖦹 Criado    : ' + new Date(m.creation*1000).toLocaleString('pt-BR'), '𖦹 Dono      : ' + (m.owner || '-') ])); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }
} };
