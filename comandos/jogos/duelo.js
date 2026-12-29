'use strict';
module.exports = { name: 'duelo', aliases: [], category: 'jogos', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('DUELO', ['𖦹 ' + (ctx.pushname||'Você') + ' desafiou o grupo! Quem aceita?'])); } };
