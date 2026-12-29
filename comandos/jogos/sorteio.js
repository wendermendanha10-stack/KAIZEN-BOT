'use strict';
module.exports = { name: 'sorteio', aliases: [], category: 'jogos', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('SORTEIO', ['𖦹 Sorteado: ' + (ctx.pushname || 'participante')])); } };
