'use strict';
module.exports = { name: 'dado', aliases: [], category: 'jogos', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('DADO', ['𖦹 Resultado: ' + (Math.floor(Math.random()*6)+1)])); } };
