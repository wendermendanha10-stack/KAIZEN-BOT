'use strict';
module.exports = {
  name: 'antidelete',
  aliases: ['antideletar'],
  category: 'admin',
  adminOnly: true,
  groupOnly: true,
  execute: async (ctx) => {
    const { cartao } = require('../../sistema/identidade-visual');
    const P = require('../../sistema/permissoes');
    const AD = require('../../sistema/antidelete');
    const sub = (ctx.args[0] || '').toLowerCase();
    const g = P.grupoCfg(ctx.chatJid);
    if (sub === 'on') {
      g.antidelete = true; P.salvarGrupos();
      return ctx.reply(cartao('ANTIDELETE ON', [
        'Proteção ativada neste grupo.',
        'Só o que estiver em cache (30 min, máx. 200 itens) pode ser recuperado.',
        'Mensagens temporárias/view-once nunca são recuperadas.',
        'Apagamentos feitos por admins em mensagens de terceiros são respeitados (não republicados).'
      ]));
    }
    if (sub === 'off') {
      g.antidelete = false; P.salvarGrupos();
      return ctx.reply(cartao('ANTIDELETE OFF', ['Proteção desativada. O cache deste grupo não será mais alimentado.']));
    }
    return ctx.reply(cartao('ANTIDELETE STATUS', [
      '𖦹 Status: ' + (g.antidelete ? 'ON' : 'OFF'),
      '𖦹 Itens em cache (todos os grupos): ' + AD._cache.size,
      'Uso: ' + ctx.prefix + 'antidelete on/off'
    ]));
  }
};
