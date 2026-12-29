'use strict';
module.exports = { name: 'base64decode', aliases: [], category: 'ferramentas', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); try { await ctx.reply(cartao('BASE64', ['𖦹 ' + Buffer.from(ctx.argsText, 'base64').toString('utf8')])); } catch(e){ await ctx.reply(cartao('ERROR', ['Base64 inválido.'])); } } };
