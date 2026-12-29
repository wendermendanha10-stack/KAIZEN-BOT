'use strict';
module.exports = { name: 'moeda', aliases: [], category: 'jogos', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('MOEDA', ['𖦹 Resultado: ' + (Math.random()<0.5?'Cara':'Coroa')])); } };
