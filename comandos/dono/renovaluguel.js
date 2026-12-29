'use strict';
module.exports = { name: 'renovaluguel', aliases: ["renovar","addtempo"], category: 'dono', ownerOnly: true, execute: async (ctx) => {
  const A = require('../../sistema/aluguel');
  const { cartao } = require('../../sistema/identidade-visual');
  const grupo = ctx.mentionedJid || ctx.chatJid; const ms = A.parseDuracao(ctx.argsText) || 86400000; const r = A.adicionarTempo(grupo, ms); await ctx.reply(cartao('ALUGUEL RENOVADO', ['𖦹 Grupo   : ' + grupo, '𖦹 Expira  : ' + new Date(r.expiraEm).toLocaleString('pt-BR')]));
} };
