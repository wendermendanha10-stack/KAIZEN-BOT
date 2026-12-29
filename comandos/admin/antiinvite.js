'use strict';
module.exports = { name: 'antiinvite', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
  const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const sub = (ctx.args[0]||'').toLowerCase(); const g = P.grupoCfg(ctx.chatJid);
  if (sub === 'on') { g.antiinvite = true; P.salvarGrupos(); return ctx.reply(cartao('ANTIINVITE ON', ['Proteção ativada.'])); }
  if (sub === 'off') { g.antiinvite = false; P.salvarGrupos(); return ctx.reply(cartao('ANTIINVITE OFF', ['Proteção desativada.'])); }
  return ctx.reply(cartao('ANTIINVITE STATUS', ['𖦹 Status: ' + (g.antiinvite ? 'ON' : 'OFF'), 'Uso: ' + ctx.prefix + 'antiinvite on/off']));
} };
