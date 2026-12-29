'use strict';
module.exports = { name: 'alugados', aliases: [], category: 'dono', ownerOnly: true, execute: async (ctx) => {
  const A = require('../../sistema/aluguel');
  const { cartao } = require('../../sistema/identidade-visual');
  const lista = A.listar(); if (!lista.length) return ctx.reply(cartao('ALUGUEIS', ['Nenhum aluguel cadastrado.'])); await ctx.reply(cartao('ALUGUEIS ATIVOS', lista.map(a => '𖦹 ' + a.grupo + ' — ' + (a.ativoAgora ? A.formatarDuracao(A.tempoRestante(a.grupo)) : 'EXPIRADO'))));
} };
