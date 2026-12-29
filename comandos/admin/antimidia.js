'use strict';
module.exports = { name: 'antimidia', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
  const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const sub = (ctx.args[0]||'').toLowerCase(); const g = P.grupoCfg(ctx.chatJid);
  if (sub === 'on') { g.antimidia = true; P.salvarGrupos(); return ctx.reply(cartao('ANTIMIDIA ON', ['Proteção ativada.'])); }
  if (sub === 'off') { g.antimidia = false; P.salvarGrupos(); return ctx.reply(cartao('ANTIMIDIA OFF', ['Proteção desativada.'])); }
  return ctx.reply(cartao('ANTIMIDIA STATUS', ['𖦹 Status: ' + (g.antimidia ? 'ON' : 'OFF'), 'Uso: ' + ctx.prefix + 'antimidia on/off']));
} };
