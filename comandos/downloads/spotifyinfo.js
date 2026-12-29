'use strict';
module.exports = { name: 'spotifyinfo', aliases: ["spotify"], category: 'downloads', execute: async (ctx) => {
  const { cartao } = require('../../sistema/identidade-visual');
  const q = ctx.argsText; if (!q) return ctx.reply(cartao('SPOTIFY', ['Uso: ' + ctx.prefix + 'spotifyinfo <termo>'])); try { const ax = require('axios'); const r = await ax.get('https://api.deezer.com/search?q=' + encodeURIComponent(q), { timeout: 20000 }); const t = r.data?.data?.[0]; if (!t) return ctx.reply(cartao('SPOTIFY', ['Nada encontrado.'])); await ctx.reply(cartao('SPOTIFY INFO', ['𖦹 Título : ' + t.title, '𖦹 Artista: ' + t.artist.name, '𖦹 Álbum  : ' + t.album.title, '𖦹 Preview: ' + (t.preview || '-') ])); } catch(e){ await ctx.reply(cartao('ERROR', ['Falha na busca.'])); }
} };
