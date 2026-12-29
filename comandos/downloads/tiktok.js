'use strict';
module.exports = { name: 'tiktok', aliases: ["tt"], category: 'downloads', execute: async (ctx) => {
  const { cartao } = require('../../sistema/identidade-visual');
  const url = ctx.argsText; if (!url) return ctx.reply(cartao('TIKTOK', ['Uso: ' + ctx.prefix + 'tiktok <url>'])); try { const ax = require('axios'); const r = await ax.get('https://api.davidcyriltech.my.id/tiktok?url=' + encodeURIComponent(url), { timeout: 30000 }); const vurl = r.data?.result?.video || r.data?.result?.url; if (!vurl) return ctx.reply(cartao('TIKTOK', ['Não foi possível obter o vídeo.'])); const vid = await ax.get(vurl, { responseType: 'arraybuffer', timeout: 90000 }); await ctx.sock.sendMessage(ctx.chatJid, { video: Buffer.from(vid.data) }, { quoted: ctx.msg }); } catch(e){ await ctx.reply(cartao('ERROR', ['Falha no download. ' + e.message.slice(0,200)])); }
} };
