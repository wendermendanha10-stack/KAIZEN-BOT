'use strict';
module.exports = { name: 'wanted', aliases: [], category: 'figurinhas', execute: async (ctx) => {
  const M = require('../../sistema/midia');
  const { cartao } = require('../../sistema/identidade-visual');
  const cfg = require('../../sistema/identidade-visual').lerConfig();
  const meta = { packname: '『 改 善 』 K A I Z E N', author: 'Wender Dev — ' + (ctx.pushname || 'Usuário') };
  const alvo = ctx.quotedMsg || ctx.msg; const buf = await M.baixarBuffer(ctx.sock, alvo).catch(() => null); if (!buf) return ctx.reply(cartao('WANTED', ['Responda a uma imagem.'])); try { const st = await M.stickerDeBuffer(buf, { efeito: 'scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2,eq=contrast=1.4:saturation=0.4' }); await ctx.sock.sendMessage(ctx.chatJid, { sticker: st }, { quoted: ctx.msg }); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }
} };
