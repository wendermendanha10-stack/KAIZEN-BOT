'use strict';
module.exports = { name: 'anticontato', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
  const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const sub = (ctx.args[0]||'').toLowerCase(); const g = P.grupoCfg(ctx.chatJid);
  if (sub === 'on') { g.anticontato = true; P.salvarGrupos(); return ctx.reply(cartao('ANTICONTATO ON', ['Proteção ativada.'])); }
  if (sub === 'off') { g.anticontato = false; P.salvarGrupos(); return ctx.reply(cartao('ANTICONTATO OFF', ['Proteção desativada.'])); }
  return ctx.reply(cartao('ANTICONTATO STATUS', ['𖦹 Status: ' + (g.anticontato ? 'ON' : 'OFF'), 'Uso: ' + ctx.prefix + 'anticontato on/off']));
} };
