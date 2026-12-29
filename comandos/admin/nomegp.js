'use strict';
module.exports = { name: 'nomegp', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const I = require('../../sistema/identidade');
const nome = ctx.argsText; if (!nome) return ctx.reply(cartao('NOME GP', ['Uso: ' + ctx.prefix + 'nomegp <novo nome>'])); try { await ctx.sock.groupUpdate(ctx.chatJid, { subject: nome }); await ctx.reply(cartao('GROUP RENAMED', ['𖦹 Novo nome: ' + nome])); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }
} };
