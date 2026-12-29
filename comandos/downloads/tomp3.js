'use strict';
module.exports = { name: 'tomp3', aliases: [], category: 'downloads', execute: async (ctx) => {
  const { cartao } = require('../../sistema/identidade-visual');
  const alvo = ctx.quotedMsg || ctx.msg; const buf = await require('../../sistema/midia').baixarBuffer(ctx.sock, alvo).catch(() => null); if (!buf) return ctx.reply(cartao('TOMP3', ['Responda a um vídeo/áudio.'])); try { const mp3 = await require('../../sistema/midia').toMp3(buf); await ctx.sock.sendMessage(ctx.chatJid, { audio: mp3, mimetype: 'audio/mpeg' }, { quoted: ctx.msg }); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }
} };
