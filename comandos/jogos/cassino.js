'use strict';
module.exports = { name: 'cassino', aliases: [], category: 'jogos', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('CASSINO', ['𖦹 Bem-vindo ao cassino Kaizen! Use ' + ctx.prefix + 'slot ou ' + ctx.prefix + 'dado'])); } };
