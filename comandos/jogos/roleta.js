'use strict';
module.exports = { name: 'roleta', aliases: [], category: 'jogos', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('ROLETA', ['𖦹 ' + (Math.random()<0.5?'Ganhou! 🎉':'Não foi dessa vez. Tente de novo!')])); } };
