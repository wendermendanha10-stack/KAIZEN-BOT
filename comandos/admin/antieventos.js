'use strict';
module.exports = { name: 'antieventos', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
  const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const sub = (ctx.args[0]||'').toLowerCase(); const g = P.grupoCfg(ctx.chatJid);
  if (sub === 'on') { g.antieventos = true; P.salvarGrupos(); return ctx.reply(cartao('ANTIEVENTOS ON', ['Proteção ativada.'])); }
  if (sub === 'off') { g.antieventos = false; P.salvarGrupos(); return ctx.reply(cartao('ANTIEVENTOS OFF', ['Proteção desativada.'])); }
  return ctx.reply(cartao('ANTIEVENTOS STATUS', ['𖦹 Status: ' + (g.antieventos ? 'ON' : 'OFF'), 'Uso: ' + ctx.prefix + 'antieventos on/off']));
} };
