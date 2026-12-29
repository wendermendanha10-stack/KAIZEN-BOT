'use strict';
module.exports = { name: 'urlencode', aliases: [], category: 'ferramentas', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('URL ENCODE', ['𖦹 ' + encodeURIComponent(ctx.argsText)])); } };
