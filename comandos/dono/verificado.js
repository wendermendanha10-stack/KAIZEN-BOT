'use strict';
/**
 * verificado on/off/status — cartão fake neste grupo (ou global no privado).
 * verificado-global on/off/status — mesmo cartão em TODAS as mensagens
 * (comando separado comandos/dono/verificado-global.js). Este comando
 * continua existindo sem remoção: override por grupo quando usado em grupo.
 */
module.exports = { name: 'verificado', aliases: [], category: 'dono', ownerOnly: true, execute: async (ctx) => {
  const V = require('../../sistema/verificado');
  const { cartao } = require('../../sistema/identidade-visual');
  const sub = (ctx.args[0] || '').toLowerCase();
  const jid = ctx.isGroup ? ctx.chatJid : null;
  if (sub === 'on') { V.definir(true, jid); return ctx.reply(cartao('VERIFICADO ON', ['Cartão visual ativado' + (jid ? ' neste grupo.' : ' globalmente.'), 'Global: ' + ctx.prefix + 'verificado-global on/off'])); }
  if (sub === 'off') { V.definir(false, jid); return ctx.reply(cartao('VERIFICADO OFF', ['Cartão visual desativado' + (jid ? ' neste grupo.' : ' globalmente.'), 'Global: ' + ctx.prefix + 'verificado-global on/off'])); }
  return ctx.reply(cartao('VERIFICADO STATUS', [
    '𖦹 Status : ' + (V.ligado(jid) ? 'ON' : 'OFF'),
    '𖦹 Global : ' + (V.ligado(null) ? 'ON' : 'OFF'),
    'Uso: ' + ctx.prefix + 'verificado on/off/status',
    'Global: ' + ctx.prefix + 'verificado-global on/off/status'
  ]));
} };
