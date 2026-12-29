'use strict';
module.exports = { name: 'mineracao', aliases: [], category: 'jogos', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('MINERAÇÃO', ['𖦹 Você encontrou ' + (Math.floor(Math.random()*50)+1) + ' pepitas de ouro!'])); } };
