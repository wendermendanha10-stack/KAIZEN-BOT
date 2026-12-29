'use strict';
module.exports = {
  name: 's',
  aliases: ['sticker', 'figurinha', 'fig'],
  category: 'figurinhas',
  execute: async (ctx) => {
    const M = require('../../sistema/midia');
    const { cartao } = require('../../sistema/identidade-visual');
    const alvo = ctx.quotedMsg || ctx.msg;
    const tipo = M.extrairMensagem(alvo) || {};
    const ehImagem = Boolean(tipo.imageMessage);
    const ehVideo = Boolean(tipo.videoMessage);
    if (!ehImagem && !ehVideo) {
      return ctx.reply(cartao('STICKER', ['Responda a uma imagem ou vídeo curto com o comando.', `Uso: ${ctx.prefix}s (respondendo à mídia)`]));
    }
    const segundos = tipo.videoMessage?.seconds || 0;
    if (ehVideo && segundos > 15) {
      return ctx.reply(cartao('STICKER', ['Vídeo muito longo para figurinha (máx. 15s).']));
    }
    const buf = await M.baixarBuffer(ctx.sock, alvo).catch(() => null);
    if (!buf || !buf.length) {
      return ctx.reply(cartao('STICKER', ['Não consegui baixar a mídia respondida.']));
    }
    try {
      await ctx.react('⏳').catch(() => {});
      const st = await M.stickerDeBuffer(buf, { video: ehVideo, duracao: ehVideo ? Math.min(segundos || 5, 10) : undefined });
      await ctx.sock.sendMessage(ctx.chatJid, { sticker: st }, { quoted: ctx.msg });
      await ctx.react('✅').catch(() => {});
    } catch (e) {
      await ctx.react('❌').catch(() => {});
      return ctx.reply(cartao('ERROR', ['Falha ao criar a figurinha.', String(e.message || e).slice(0, 300)]));
    }
  }
};
