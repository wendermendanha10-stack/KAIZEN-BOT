'use strict';
module.exports = { name: 'dominioinfo', aliases: [], category: 'utils', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('DOMÍNIO', ['Uso: ' + ctx.prefix + 'dominioinfo <domínio>'])); } };
