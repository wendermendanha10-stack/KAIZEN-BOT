'use strict';
module.exports = { name: 'descgp', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const I = require('../../sistema/identidade');
const desc = ctx.argsText; if (!desc) return ctx.reply(cartao('DESC GP', ['Uso: ' + ctx.prefix + 'descgp <descrição>'])); try { await ctx.sock.groupUpdate(ctx.chatJid, { desc }); await ctx.reply(cartao('DESCRIPTION UPDATED', ['𖦹 Descrição atualizada.'])); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }
} };
