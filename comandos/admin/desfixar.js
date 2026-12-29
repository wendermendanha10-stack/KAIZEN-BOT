'use strict';
module.exports = {
  name: 'desfixar',
  aliases: ['unpin'],
  category: 'admin',
  adminOnly: true,
  groupOnly: true,
  execute: async (ctx) => {
    const { cartao } = require('../../sistema/identidade-visual');
    const M = require('../../sistema/midia');
    const chave = M.chaveCitada(ctx.msg);
    if (!chave || !chave.id) {
      return ctx.reply(cartao('DESFIXAR', ['Responda à mensagem fixada que deseja desafixar.', `Uso: ${ctx.prefix}desfixar (respondendo à mensagem)`]));
    }
    // Docs oficiais Baileys v7 (messaging/message-actions#pin-a-message):
    // { pin: message.key, type: proto.PinInChat.Type.UNPIN_FOR_ALL }.
    // O enum vale 2 na 7.3.1 instalada; usamos o enum quando disponivel.
    try {
      let tipoPin = 2;
      try {
        const B = await require('../../sistema/baileys-loader').carregarBaileys();
        if (B.proto && B.proto.PinInChat && B.proto.PinInChat.Type) tipoPin = B.proto.PinInChat.Type.UNPIN_FOR_ALL;
      } catch {}
      await ctx.sock.sendMessage(ctx.chatJid, { pin: chave, type: tipoPin });
      return ctx.reply(cartao('DESFIXAR DONE', ['Mensagem desafixada do grupo.']));
    } catch (e) {
      return ctx.reply(cartao('DESFIXAR', [
        'Não foi possível desafixar a mensagem.',
        'Verifique se o bot é administrador do grupo e se a mensagem está fixada.',
        String(e.message || e).slice(0, 200)
      ]));
    }
  }
};
