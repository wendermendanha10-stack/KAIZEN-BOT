'use strict';
module.exports = {
  name: 'cita',
  aliases: ['citar'],
  category: 'utils',
  execute: async (ctx) => {
    const { cartao } = require('../../sistema/identidade-visual');
    const M = require('../../sistema/midia');
    const texto = String(ctx.argsText || '').trim();
    const citada = ctx.quotedMsg;
    if (!texto && !citada) {
      return ctx.reply(cartao('CITA', [`Uso: ${ctx.prefix}cita <texto> — ou responda a uma mensagem com ${ctx.prefix}cita`]));
    }
    const conteudo = texto || 'Mensagem citada:';
    try {
      if (citada) {
        // Citação REAL: a mensagem respondida vai como quoted da resposta
        // (funciona para texto, imagem, áudio, vídeo etc. quando o
        // contextInfo da original está disponível).
        await ctx.sock.sendMessage(ctx.chatJid, { text: conteudo }, { quoted: citada });
      } else {
        await ctx.reply(conteudo);
      }
      return;
    } catch (e) {
      // Fallback honesto: quoted fake com o texto citado (nunca inventa JID de terceiro).
      try {
        const fake = {
          key: { remoteJid: ctx.chatJid, participant: ctx.userJid, id: 'CITA' + Date.now(), fromMe: false },
          pushName: ctx.pushname || 'Kaizen',
          message: { conversation: texto || M.textoDaMensagem(citada || ctx.msg) || 'mensagem' }
        };
        await ctx.sock.sendMessage(ctx.chatJid, { text: conteudo }, { quoted: fake });
      } catch {
        return ctx.reply(cartao('ERROR', ['Falha ao citar a mensagem.', String(e.message || e).slice(0, 200)]));
      }
    }
  }
};
