'use strict';
module.exports = { name: 'fazenda', aliases: [], category: 'jogos', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('FAZENDA', ['𖦹 Sua fazenda produziu ' + (Math.floor(Math.random()*100)+1) + ' itens hoje.'])); } };
