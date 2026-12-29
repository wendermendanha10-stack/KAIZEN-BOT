'use strict';
module.exports = { name: 'pixel', aliases: [], category: 'figurinhas', execute: async (ctx) => {
  const M = require('../../sistema/midia');
  const { cartao } = require('../../sistema/identidade-visual');
  const cfg = require('../../sistema/identidade-visual').lerConfig();
  const meta = { packname: '『 改 善 』 K A I Z E N', author: 'Wender Dev — ' + (ctx.pushname || 'Usuário') };
  const alvo = ctx.quotedMsg || ctx.msg; const buf = await M.baixarBuffer(ctx.sock, alvo).catch(() => null); if (!buf) return ctx.reply(cartao('PIXEL', ['Responda a uma imagem.'])); try { const st = await M.stickerDeBuffer(buf, { efeito: 'scale=64:64,scale=512:512:flags=neighbor' }); await ctx.sock.sendMessage(ctx.chatJid, { sticker: st }, { quoted: ctx.msg }); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }
} };
