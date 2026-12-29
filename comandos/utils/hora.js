'use strict';
module.exports = { name: 'hora', aliases: ["data"], category: 'utils', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('HORÁRIO', ['𖦹 Agora: ' + new Date().toLocaleString('pt-BR')])); } };
