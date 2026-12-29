'use strict';
module.exports = { name: 'blackjack', aliases: [], category: 'jogos', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('BLACKJACK', ['𖦹 Você: ' + (Math.floor(Math.random()*11)+12) + ' | Dealer: ' + (Math.floor(Math.random()*11)+16)])); } };
