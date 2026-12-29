'use strict';
module.exports = { name: 'frase', aliases: [], category: 'brincadeiras', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('FRASE DO DIA', ['𖦹 ' + ["A melhoria contínua é um processo, não um evento.","Pequenos passos diários geram grandes resultados.","改善は無限 — a melhoria é infinita."][Math.floor(Math.random()*3)]])); } };
