'use strict';
module.exports = { name: 'antispam', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
  const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const sub = (ctx.args[0]||'').toLowerCase(); const g = P.grupoCfg(ctx.chatJid);
  if (sub === 'on') { g.antispam = true; P.salvarGrupos(); return ctx.reply(cartao('ANTISPAM ON', ['Proteção ativada.'])); }
  if (sub === 'off') { g.antispam = false; P.salvarGrupos(); return ctx.reply(cartao('ANTISPAM OFF', ['Proteção desativada.'])); }
  return ctx.reply(cartao('ANTISPAM STATUS', ['𖦹 Status: ' + (g.antispam ? 'ON' : 'OFF'), 'Uso: ' + ctx.prefix + 'antispam on/off']));
} };
