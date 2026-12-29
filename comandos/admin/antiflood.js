'use strict';
module.exports = { name: 'antiflood', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
  const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const sub = (ctx.args[0]||'').toLowerCase(); const g = P.grupoCfg(ctx.chatJid);
  if (sub === 'on') { g.antiflood = true; P.salvarGrupos(); return ctx.reply(cartao('ANTIFLOOD ON', ['Proteção ativada.'])); }
  if (sub === 'off') { g.antiflood = false; P.salvarGrupos(); return ctx.reply(cartao('ANTIFLOOD OFF', ['Proteção desativada.'])); }
  return ctx.reply(cartao('ANTIFLOOD STATUS', ['𖦹 Status: ' + (g.antiflood ? 'ON' : 'OFF'), 'Uso: ' + ctx.prefix + 'antiflood on/off']));
} };
