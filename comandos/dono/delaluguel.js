'use strict';
module.exports = { name: 'delaluguel', aliases: [], category: 'dono', ownerOnly: true, execute: async (ctx) => {
  const A = require('../../sistema/aluguel');
  const { cartao } = require('../../sistema/identidade-visual');
  const grupo = ctx.mentionedJid || ctx.chatJid; const ok = A.remover(grupo); await ctx.reply(cartao('ALUGUEL REMOVIDO', ['𖦹 Grupo : ' + grupo, '𖦹 Status: ' + (ok ? 'REMOVIDO' : 'Não encontrado')]));
} };
