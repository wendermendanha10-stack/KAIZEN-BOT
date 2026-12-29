'use strict';
module.exports = { name: 'abrir', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const I = require('../../sistema/identidade');
try { await ctx.sock.groupSettingUpdate(ctx.chatJid, 'not_announcement'); await ctx.reply(cartao('GROUP OPEN', ['𖦹 Grupo aberto.'])); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }
} };
