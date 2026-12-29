'use strict';
module.exports = { name: 'sairgrupos', aliases: [], category: 'dono', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('SAIR DOS GRUPOS', ['Use com confirmação do proprietário.'])); } };
