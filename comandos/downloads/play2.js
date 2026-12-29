'use strict';
module.exports = { name: 'play2', aliases: [], category: 'downloads', execute: async (ctx) => {
  const { cartao } = require('../../sistema/identidade-visual');
  const q = ctx.argsText; if (!q) return ctx.reply(cartao('PLAY2', ['Uso: ' + ctx.prefix + 'play2 <música> (áudio de voz)'])); try { const ax = require('axios'); const r = await ax.get('https://api.davidcyriltech.my.id/ytdl?url=' + encodeURIComponent('ytsearch:' + q), { timeout: 30000 }).catch(() => null); const info = r?.data?.result; if (!info?.download_url) return ctx.reply(cartao('PLAY2', ['Não encontrei áudio para: ' + q])); const aud = await ax.get(info.download_url, { responseType: 'arraybuffer', timeout: 60000 }); await ctx.sock.sendMessage(ctx.chatJid, { audio: Buffer.from(aud.data), mimetype: 'audio/mpeg', ptt: true }, { quoted: ctx.msg }); } catch(e){ await ctx.reply(cartao('ERROR', ['Falha no download. ' + e.message.slice(0,200)])); }
} };
