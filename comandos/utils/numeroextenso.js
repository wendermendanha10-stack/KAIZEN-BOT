'use strict';
module.exports = { name: 'numeroextenso', aliases: [], category: 'utils', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('NÚMERO POR EXTENSO', ['Use: ' + ctx.prefix + 'numeroextenso <número>'])); } };
