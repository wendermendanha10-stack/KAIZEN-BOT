'use strict';
module.exports = { name: 'futebolquiz', aliases: [], category: 'jogos', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('FUTEBOL QUIZ', ['𖦹 Qual seleção tem mais Copas do Mundo? Responda com ' + ctx.prefix + 'quiz'])); } };
