'use strict';
module.exports = { name: 'gerador', aliases: [], category: 'ferramentas', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('GERADOR', ['Uso: ' + ctx.prefix + 'gerador <texto>'])); } };
