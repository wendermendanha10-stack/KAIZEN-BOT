'use strict';
module.exports = { name: 'fakechat', aliases: [], category: 'ferramentas', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('FAKE CHAT', ['Uso: ' + ctx.prefix + 'fakechat <texto> (em breve via imagem)'])); } };
