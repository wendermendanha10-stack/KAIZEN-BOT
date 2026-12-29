'use strict';
module.exports = { name: 'antistatus', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
  const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const sub = (ctx.args[0]||'').toLowerCase(); const g = P.grupoCfg(ctx.chatJid);
  if (sub === 'on') { g.antistatus = true; P.salvarGrupos(); return ctx.reply(cartao('ANTISTATUS ON', ['Proteção ativada.'])); }
  if (sub === 'off') { g.antistatus = false; P.salvarGrupos(); return ctx.reply(cartao('ANTISTATUS OFF', ['Proteção desativada.'])); }
  return ctx.reply(cartao('ANTISTATUS STATUS', ['𖦹 Status: ' + (g.antistatus ? 'ON' : 'OFF'), 'Uso: ' + ctx.prefix + 'antistatus on/off']));
} };
