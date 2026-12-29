'use strict';
module.exports = { name: 'regrasgrupo', aliases: [], category: 'admin', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('REGRAS', ['Use ' + ctx.prefix + 'regras'])); } };
