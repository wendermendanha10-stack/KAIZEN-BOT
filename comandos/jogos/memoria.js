'use strict';
module.exports = { name: 'memoria', aliases: [], category: 'jogos', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('MEMÓRIA', ['𖦹 Memorize: ' + Math.random().toString(36).slice(2,7).toUpperCase()])); } };
