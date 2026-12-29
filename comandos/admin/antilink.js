'use strict';
module.exports = { name: 'antilink', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
  const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const sub = (ctx.args[0]||'').toLowerCase(); const g = P.grupoCfg(ctx.chatJid);
  if (sub === 'on') { g.antilink = true; P.salvarGrupos(); return ctx.reply(cartao('ANTILINK ON', ['Proteção ativada.'])); }
  if (sub === 'off') { g.antilink = false; P.salvarGrupos(); return ctx.reply(cartao('ANTILINK OFF', ['Proteção desativada.'])); }
  return ctx.reply(cartao('ANTILINK STATUS', ['𖦹 Status: ' + (g.antilink ? 'ON' : 'OFF'), 'Uso: ' + ctx.prefix + 'antilink on/off']));
} };
