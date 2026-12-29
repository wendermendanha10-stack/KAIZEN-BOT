'use strict';
module.exports = { name: 'meme', aliases: [], category: 'brincadeiras', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('MEME', ['𖦹 ' + ["Quando o bot acorda antes do dono...","Eu só queria um café e o Wi-Fi caiu."][Math.floor(Math.random()*2)]])); } };
