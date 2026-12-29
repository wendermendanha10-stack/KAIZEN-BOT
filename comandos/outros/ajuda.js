'use strict';
module.exports = { name: 'ajuda', aliases: ["help","comandos"], category: 'outros', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('AJUDA', ['Use ' + ctx.prefix + 'menu para ver os comandos.'])); } };
