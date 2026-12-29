'use strict';
module.exports = { name: 'ytmp4', aliases: [], category: 'downloads', execute: async (ctx) => { const reg = require('../../import'); const alvo = reg.buscar('playvideo'); if (alvo) return alvo.execute(ctx); const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('YT MP4', ['Indisponível no momento.'])); } };
