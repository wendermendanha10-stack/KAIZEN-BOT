'use strict';
/**
 * verificado-global on/off/status — liga/desliga o cartão fake
 * "✓ Verificado" em TODAS as mensagens do bot (texto, menus com botões,
 * figurinhas, áudios, imagens...), em todos os grupos e no privado.
 * Não remove o comando verificado (por grupo): apenas adiciona o escopo
 * global pedido. Persistência em config/verificado.json.
 */
module.exports = { name: 'verificado-global', aliases: ['verificadog', 'vglobal'], category: 'dono', ownerOnly: true, execute: async (ctx) => {
  const V = require('../../sistema/verificado');
  const { cartao } = require('../../sistema/identidade-visual');
  const sub = (ctx.args[0] || '').toLowerCase();
  if (sub === 'on' || sub === 'ativar' || sub === 'ligar') {
    V.definir(true, null);
    return ctx.reply(cartao('VERIFICADO GLOBAL ON', [
      '𖦹 Status : ON (global)',
      'Cartão visual ativo em todas as mensagens: texto, menus, botões, figurinhas, áudios e imagens.'
    ]));
  }
  if (sub === 'off' || sub === 'desativar' || sub === 'desligar') {
    V.definir(false, null);
    return ctx.reply(cartao('VERIFICADO GLOBAL OFF', [
      '𖦹 Status : OFF (global)',
      'Cartão visual desativado globalmente. O override por grupo (verificado) continua valendo onde definido.'
    ]));
  }
  return ctx.reply(cartao('VERIFICADO GLOBAL STATUS', [
    '𖦹 Global : ' + (V.ligado(null) ? 'ON' : 'OFF'),
    '𖦹 Este chat: ' + (V.ligado(ctx.isGroup ? ctx.chatJid : null) ? 'ON' : 'OFF'),
    'Uso: ' + ctx.prefix + 'verificado-global on/off/status',
    'Por grupo: ' + ctx.prefix + 'verificado on/off/status'
  ]));
} };
