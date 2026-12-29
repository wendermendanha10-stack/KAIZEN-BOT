'use strict';
module.exports = { name: 'base64', aliases: [], category: 'ferramentas', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); if (!ctx.argsText) return ctx.reply(cartao('BASE64', ['Uso: ' + ctx.prefix + 'base64 <texto>'])); await ctx.reply(cartao('BASE64', ['𖦹 ' + Buffer.from(ctx.argsText).toString('base64')])); } };
