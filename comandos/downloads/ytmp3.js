'use strict';
module.exports = { name: 'ytmp3', aliases: [], category: 'downloads', execute: async (ctx) => { const reg = require('../../import'); const alvo = reg.buscar('play'); if (alvo) return alvo.execute(ctx); const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('YT MP3', ['Indisponível no momento.'])); } };
