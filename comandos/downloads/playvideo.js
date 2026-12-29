'use strict';
module.exports = { name: 'playvideo', aliases: ["pv"], category: 'downloads', execute: async (ctx) => {
  const { cartao } = require('../../sistema/identidade-visual');
  const q = ctx.argsText; if (!q) return ctx.reply(cartao('PLAYVIDEO', ['Uso: ' + ctx.prefix + 'playvideo <vídeo>'])); try { const ax = require('axios'); const r = await ax.get('https://api.davidcyriltech.my.id/ytdl?url=' + encodeURIComponent('ytsearch:' + q), { timeout: 30000 }).catch(() => null); const info = r?.data?.result; if (!info?.download_url) return ctx.reply(cartao('PLAYVIDEO', ['Não encontrei vídeo para: ' + q])); const vid = await ax.get(info.download_url, { responseType: 'arraybuffer', timeout: 90000 }); await ctx.sock.sendMessage(ctx.chatJid, { video: Buffer.from(vid.data), fileName: (info.title||q) + '.mp4' }, { quoted: ctx.msg }); } catch(e){ await ctx.reply(cartao('ERROR', ['Falha no download. ' + e.message.slice(0,200)])); }
} };
