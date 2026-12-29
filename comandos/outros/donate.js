'use strict';
module.exports = { name: 'donate', aliases: [], category: 'outros', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('APOIE O PROJETO', ['𖦹 Creator: Wender Dev', '𖦹 Obrigado pelo apoio!'])); } };
