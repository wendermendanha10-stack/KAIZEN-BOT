'use strict';
module.exports = { name: 'regras', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const I = require('../../sistema/identidade');
const g = P.grupoCfg(ctx.chatJid); const cfg = require('../../sistema/identidade-visual').lerConfig(); await ctx.reply(g.regras || cfg.regrasPadrao);
} };
