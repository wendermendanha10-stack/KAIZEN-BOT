'use strict';
module.exports = { name: 'listapalavras', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const I = require('../../sistema/identidade');
const l = P.palavrasDoGrupo(ctx.chatJid); await ctx.reply(cartao('PALAVRAS PROIBIDAS', l.length ? l.map(p => '𖦹 ' + p) : ['Nenhuma palavra cadastrada.']));
} };
