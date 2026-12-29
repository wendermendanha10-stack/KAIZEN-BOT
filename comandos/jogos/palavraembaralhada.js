'use strict';
module.exports = { name: 'palavraembaralhada', aliases: [], category: 'jogos', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('PALAVRA EMBARALHADA', ['𖦹 Desembaralhe: ' + 'sistema'.split('').sort(()=>Math.random()-0.5).join('')])); } };
