'use strict';
module.exports = { name: 'tiroaotalvo', aliases: [], category: 'jogos', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('TIRO AO ALVO', ['𖦹 Você acertou ' + (Math.floor(Math.random()*10)+1) + '/10!'])); } };
