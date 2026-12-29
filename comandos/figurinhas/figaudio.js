'use strict';
module.exports = { name: 'figaudio', aliases: ["figaud"], category: 'figurinhas', execute: async (ctx) => {
  const M = require('../../sistema/midia');
  const { cartao } = require('../../sistema/identidade-visual');
  const cfg = require('../../sistema/identidade-visual').lerConfig();
  const meta = { packname: '『 改 善 』 K A I Z E N', author: 'Wender Dev — ' + (ctx.pushname || 'Usuário') };
  const alvo = ctx.quotedMsg || ctx.msg; const buf = await M.baixarBuffer(ctx.sock, alvo).catch(() => null); if (!buf) return ctx.reply(cartao('FIG AUDIO', ['Responda a um áudio/vídeo.'])); try { const mp3 = await M.toMp3(buf); await ctx.sock.sendMessage(ctx.chatJid, { audio: mp3, mimetype: 'audio/mpeg' }, { quoted: ctx.msg }); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }
} };
