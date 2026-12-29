'use strict';
module.exports = { name: 'antidocumento', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
  const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const sub = (ctx.args[0]||'').toLowerCase(); const g = P.grupoCfg(ctx.chatJid);
  if (sub === 'on') { g.antidocumento = true; P.salvarGrupos(); return ctx.reply(cartao('ANTIDOCUMENTO ON', ['Proteção ativada.'])); }
  if (sub === 'off') { g.antidocumento = false; P.salvarGrupos(); return ctx.reply(cartao('ANTIDOCUMENTO OFF', ['Proteção desativada.'])); }
  return ctx.reply(cartao('ANTIDOCUMENTO STATUS', ['𖦹 Status: ' + (g.antidocumento ? 'ON' : 'OFF'), 'Uso: ' + ctx.prefix + 'antidocumento on/off']));
} };
