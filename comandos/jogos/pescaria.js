'use strict';
module.exports = { name: 'pescaria', aliases: [], category: 'jogos', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('PESCARIA', ['𖦹 Você pescou um ' + ['peixe','lula','caranguejo','tesouro'][Math.floor(Math.random()*4)] + '!'])); } };
