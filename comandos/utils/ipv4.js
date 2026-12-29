'use strict';
module.exports = { name: 'ipv4', aliases: [], category: 'utils', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('IPV4', ['𖦹 Seu IP público pode ser visto em ' + ctx.prefix + 'cep ou nas configurações do roteador.'])); } };
