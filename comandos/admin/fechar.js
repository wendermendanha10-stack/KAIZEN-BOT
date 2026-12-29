'use strict';
module.exports = { name: 'fechar', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const I = require('../../sistema/identidade');
try { await ctx.sock.groupSettingUpdate(ctx.chatJid, 'announcement'); await ctx.reply(cartao('GROUP CLOSED', ['𖦹 Grupo fechado para mensagens.'])); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }
} };
