'use strict';
module.exports = { name: 'corrida', aliases: [], category: 'jogos', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('CORRIDA', ['𖦹 ' + (ctx.pushname||'Você') + ' correu ' + (Math.floor(Math.random()*100)+1) + 'm!'])); } };
