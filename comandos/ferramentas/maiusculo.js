'use strict';
module.exports = { name: 'maiusculo', aliases: [], category: 'ferramentas', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('MAIÚSCULO', ['𖦹 ' + ctx.argsText.toUpperCase()])); } };
