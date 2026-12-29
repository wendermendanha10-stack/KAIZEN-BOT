'use strict';
module.exports = { name: 'instagram', aliases: ["ig"], category: 'downloads', execute: async (ctx) => {
  const { cartao } = require('../../sistema/identidade-visual');
  const url = ctx.argsText; if (!url) return ctx.reply(cartao('INSTAGRAM', ['Uso: ' + ctx.prefix + 'instagram <url>'])); try { const ax = require('axios'); const r = await ax.get('https://api.davidcyriltech.my.id/instagram?url=' + encodeURIComponent(url), { timeout: 30000 }); const vurl = r.data?.result?.download || r.data?.result?.url; if (!vurl) return ctx.reply(cartao('INSTAGRAM', ['Não foi possível obter a mídia.'])); const vid = await ax.get(vurl, { responseType: 'arraybuffer', timeout: 90000 }); await ctx.sock.sendMessage(ctx.chatJid, { video: Buffer.from(vid.data) }, { quoted: ctx.msg }); } catch(e){ await ctx.reply(cartao('ERROR', ['Falha no download. ' + e.message.slice(0,200)])); }
} };
