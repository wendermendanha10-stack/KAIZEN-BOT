'use strict';
module.exports = { name: 'farewell', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const I = require('../../sistema/identidade');
const sub = (ctx.args[0]||'').toLowerCase(); const g = P.grupoCfg(ctx.chatJid); if (sub==='on'){ g.farewell = true; P.salvarGrupos(); return ctx.reply(cartao('FAREWELL ON', ['Despedida ativada.'])); } if (sub==='off'){ g.farewell = false; P.salvarGrupos(); return ctx.reply(cartao('FAREWELL OFF', ['Despedida desativada.'])); } await ctx.reply(cartao('FAREWELL STATUS', ['𖦹 Status: ' + (g.farewell === false ? 'OFF' : 'ON')]));
} };
