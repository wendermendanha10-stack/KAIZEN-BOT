'use strict';
module.exports = { name: 'urldecode', aliases: [], category: 'ferramentas', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); try { await ctx.reply(cartao('URL DECODE', ['𖦹 ' + decodeURIComponent(ctx.argsText)])); } catch(e){ await ctx.reply(cartao('ERROR', ['URL inválida.'])); } } };
