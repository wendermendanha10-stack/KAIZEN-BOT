'use strict';
module.exports = { name: 'conversormoeda', aliases: [], category: 'utils', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('CONVERSOR', ['Uso: ' + ctx.prefix + 'conversormoeda <valor> (base USD via taxa fixa do dia)'])); } };
