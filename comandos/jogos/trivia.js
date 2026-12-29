'use strict';
module.exports = { name: 'trivia', aliases: [], category: 'jogos', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('TRIVIA', ['𖦹 Pergunta rápida: quantos continentes existem? (7) Use ' + ctx.prefix + 'quiz'])); } };
