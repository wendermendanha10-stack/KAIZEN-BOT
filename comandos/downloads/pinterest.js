'use strict';
module.exports = { name: 'pinterest', aliases: ["pin"], category: 'downloads', execute: async (ctx) => {
  const { cartao } = require('../../sistema/identidade-visual');
  const q = ctx.argsText; if (!q) return ctx.reply(cartao('PINTEREST', ['Uso: ' + ctx.prefix + 'pinterest <termo>'])); try { const ax = require('axios'); const r = await ax.get('https://api.davidcyriltech.my.id/pinterest?query=' + encodeURIComponent(q), { timeout: 30000 }); const imgs = r.data?.result || []; if (!imgs.length) return ctx.reply(cartao('PINTEREST', ['Nada encontrado.'])); const img = await ax.get(imgs[0].url || imgs[0], { responseType: 'arraybuffer', timeout: 30000 }); await ctx.sock.sendMessage(ctx.chatJid, { image: Buffer.from(img.data), caption: '『 改 善 』 K A I Z E N\n\n𖦹 PINTEREST\n\n' + q }, { quoted: ctx.msg }); } catch(e){ await ctx.reply(cartao('ERROR', ['Falha na busca. ' + e.message.slice(0,200)])); }
} };
