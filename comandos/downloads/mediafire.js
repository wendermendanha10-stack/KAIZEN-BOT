'use strict';
module.exports = { name: 'mediafire', aliases: ["mf"], category: 'downloads', execute: async (ctx) => {
  const { cartao } = require('../../sistema/identidade-visual');
  const url = ctx.argsText; if (!url) return ctx.reply(cartao('MEDIAFIRE', ['Uso: ' + ctx.prefix + 'mediafire <url>'])); try { const ax = require('axios'); const r = await ax.get('https://api.davidcyriltech.my.id/mediafire?url=' + encodeURIComponent(url), { timeout: 30000 }); const d = r.data?.result; if (!d?.link && !d?.url) return ctx.reply(cartao('MEDIAFIRE', ['Não foi possível obter o link.'])); await ctx.reply(cartao('MEDIAFIRE', ['𖦹 Arquivo: ' + (d.name || '-'), '𖦹 Link: ' + (d.link || d.url)])); } catch(e){ await ctx.reply(cartao('ERROR', ['Falha. ' + e.message.slice(0,200)])); }
} };
