'use strict';
module.exports = { name: 'minusculo', aliases: [], category: 'ferramentas', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('MINÚSCULO', ['𖦹 ' + ctx.argsText.toLowerCase()])); } };
