'use strict';
module.exports = { name: 'textoanimado', aliases: [], category: 'ferramentas', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('TEXTO ANIMADO', ['Uso: ' + ctx.prefix + 'textoanimado <texto>'])); } };
