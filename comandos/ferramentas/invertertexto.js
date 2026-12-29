'use strict';
module.exports = { name: 'invertertexto', aliases: [], category: 'ferramentas', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('TEXTO INVERTIDO', ['𖦹 ' + ctx.argsText.split('').reverse().join('')])); } };
