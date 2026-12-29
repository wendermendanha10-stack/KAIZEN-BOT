'use strict';
module.exports = { name: 'antipalavra', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
  const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const sub = (ctx.args[0]||'').toLowerCase(); const g = P.grupoCfg(ctx.chatJid);
  if (sub === 'on') { g.antipalavra = true; P.salvarGrupos(); return ctx.reply(cartao('ANTIPALAVRA ON', ['Proteção ativada.'])); }
  if (sub === 'off') { g.antipalavra = false; P.salvarGrupos(); return ctx.reply(cartao('ANTIPALAVRA OFF', ['Proteção desativada.'])); }
  return ctx.reply(cartao('ANTIPALAVRA STATUS', ['𖦹 Status: ' + (g.antipalavra ? 'ON' : 'OFF'), 'Uso: ' + ctx.prefix + 'antipalavra on/off']));
} };
