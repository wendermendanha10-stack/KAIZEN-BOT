'use strict';
module.exports = { name: 'alugar', aliases: ["aluguel"], category: 'dono', ownerOnly: true, execute: async (ctx) => {
  const A = require('../../sistema/aluguel');
  const { cartao } = require('../../sistema/identidade-visual');
  const grupo = ctx.mentionedJid || ctx.chatJid; const ms = A.parseDuracao(ctx.argsText); if (!ms) return ctx.reply(cartao('ALUGAR', ['Uso: ' + ctx.prefix + 'alugar <30m|2h|7d> (no grupo ou marcando)'])); const r = A.adicionarTempo(grupo, ms); await ctx.reply(cartao('ALUGUEL ATIVO', ['𖦹 Grupo   : ' + grupo, '𖦹 Expira  : ' + new Date(r.expiraEm).toLocaleString('pt-BR'), '𖦹 Restante: ' + A.formatarDuracao(A.tempoRestante(grupo))]));
} };
