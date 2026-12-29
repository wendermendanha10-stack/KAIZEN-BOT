'use strict';
module.exports = { name: 'letras', aliases: ["letra"], category: 'downloads', execute: async (ctx) => {
  const { cartao } = require('../../sistema/identidade-visual');
  const q = ctx.argsText; if (!q) return ctx.reply(cartao('LETRAS', ['Uso: ' + ctx.prefix + 'letras <artista - música>'])); try { const ax = require('axios'); const r = await ax.get('https://api.lyrics.ovh/v1/' + encodeURIComponent(q.split('-')[0]||'') + '/' + encodeURIComponent((q.split('-')[1]||'').trim()), { timeout: 20000 }); await ctx.reply('『 改 善 』 K A I Z E N\n\n𖦹 LETRAS\n\n' + String(r.data.lyrics||'Letra não encontrada.').slice(0, 3500) + '\n\n改善は無限。'); } catch(e){ await ctx.reply(cartao('LETRAS', ['Não encontrei a letra. Use: artista - música'])); }
} };
