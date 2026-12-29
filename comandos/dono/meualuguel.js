'use strict';
module.exports = { name: 'meualuguel', aliases: ["veraluguel","tempoaluguel"], category: 'dono', ownerOnly: true, execute: async (ctx) => {
  const A = require('../../sistema/aluguel');
  const { cartao } = require('../../sistema/identidade-visual');
  const a = A.get(ctx.chatJid); if (!a) return ctx.reply(cartao('MEU ALUGUEL', ['Este grupo não possui aluguel.'])); await ctx.reply(cartao('MEU ALUGUEL', ['𖦹 Status  : ' + (A.ativo(ctx.chatJid) ? 'ATIVO' : 'EXPIRADO'), '𖦹 Expira  : ' + new Date(a.expiraEm).toLocaleString('pt-BR'), '𖦹 Restante: ' + A.formatarDuracao(A.tempoRestante(ctx.chatJid))]));
} };
