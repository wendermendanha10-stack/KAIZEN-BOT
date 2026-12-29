'use strict';
module.exports = {
  name: 'fixar',
  aliases: ['pin'],
  category: 'admin',
  adminOnly: true,
  groupOnly: true,
  execute: async (ctx) => {
    const { cartao } = require('../../sistema/identidade-visual');
    const M = require('../../sistema/midia');
    const chave = M.chaveCitada(ctx.msg);
    if (!chave || !chave.id) {
      return ctx.reply(cartao('FIXAR', ['Responda à mensagem que deseja fixar com o comando.', `Uso: ${ctx.prefix}fixar (respondendo à mensagem)`]));
    }
    // Docs oficiais Baileys v7 (messaging/message-actions#pin-a-message):
    // { pin: message.key, type: proto.PinInChat.Type.PIN_FOR_ALL }.
    // O enum vale 1 na 7.3.1 instalada (confirmado via proto.PinInChat.Type);
    // usamos o enum quando disponivel, senao o literal 1. Exige bot admin.
    try {
      let tipoPin = 1;
      try {
        const B = await require('../../sistema/baileys-loader').carregarBaileys();
        if (B.proto && B.proto.PinInChat && B.proto.PinInChat.Type) tipoPin = B.proto.PinInChat.Type.PIN_FOR_ALL;
      } catch {}
      await ctx.sock.sendMessage(ctx.chatJid, { pin: chave, type: tipoPin, time: 2592000 });
      return ctx.reply(cartao('FIXAR DONE', ['Mensagem fixada para todos no grupo (30 dias).']));
    } catch (e) {
      return ctx.reply(cartao('FIXAR', [
        'Não foi possível fixar a mensagem.',
        'Verifique se o bot é administrador do grupo e se a mensagem ainda existe.',
        String(e.message || e).slice(0, 200)
      ]));
    }
  }
};
