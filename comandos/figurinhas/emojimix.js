'use strict';
module.exports = { name: 'emojimix', aliases: [], category: 'figurinhas', execute: async (ctx) => {
  const M = require('../../sistema/midia');
  const { cartao } = require('../../sistema/identidade-visual');
  const cfg = require('../../sistema/identidade-visual').lerConfig();
  const meta = { packname: '『 改 善 』 K A I Z E N', author: 'Wender Dev — ' + (ctx.pushname || 'Usuário') };
  const emojis = (ctx.argsText || '😂').split(/\s+/).filter(Boolean); if (emojis.length < 2) return ctx.reply(cartao('EMOJIMIX', ['Uso: ' + ctx.prefix + 'emojimix 😂 😍'])); const url = 'https://emojikitchen.dev/api/kitchen/' + encodeURIComponent(emojis[0]) + '/' + encodeURIComponent(emojis[1]); try { const r = await require('axios').get(url, { responseType: 'arraybuffer', timeout: 15000 }); const st = await M.stickerDeBuffer(Buffer.from(r.data)); await ctx.sock.sendMessage(ctx.chatJid, { sticker: st }, { quoted: ctx.msg }); } catch(e){ await ctx.reply(cartao('ERROR', ['Falha ao gerar mix. ' + e.message.slice(0,200)])); }
} };
