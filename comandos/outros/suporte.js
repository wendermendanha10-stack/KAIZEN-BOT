'use strict';
module.exports = { name: 'suporte', aliases: [], category: 'outros', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('SUPORTE', ['𖦹 Creator: Wender Dev', '𖦹 Sistema: Kaizen Bot 1.0.0'])); } };
