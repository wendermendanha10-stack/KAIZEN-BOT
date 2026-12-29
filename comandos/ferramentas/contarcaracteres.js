'use strict';
module.exports = { name: 'contarcaracteres', aliases: [], category: 'ferramentas', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('CONTADOR', ['𖦹 Caracteres: ' + ctx.argsText.length, '𖦹 Palavras : ' + (ctx.argsText.trim() ? ctx.argsText.trim().split(/\s+/).length : 0)])); } };
