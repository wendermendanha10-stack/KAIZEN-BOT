'use strict';
module.exports = { name: 'slot', aliases: [], category: 'jogos', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('SLOT', ['𖦹 Girando... ' + ['🍒','🍋','🔔','⭐','💎'][Math.floor(Math.random()*5)] + ' ' + ['🍒','🍋','🔔','⭐','💎'][Math.floor(Math.random()*5)] + ' ' + ['🍒','🍋','🔔','⭐','💎'][Math.floor(Math.random()*5)]])); } };
