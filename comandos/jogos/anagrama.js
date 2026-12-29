'use strict';
module.exports = { name: 'anagrama', aliases: [], category: 'jogos', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('ANAGRAMA', ['𖦹 Desembaralhe: ' + ('kaizen'.split('').sort(()=>Math.random()-0.5).join('')) + ' (dica: melhoria contínua em japonês)'])); } };
