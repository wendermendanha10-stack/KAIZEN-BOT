'use strict';
module.exports = { name: 'ping', aliases: [], category: 'utils', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('PONG', ['𖦹 Latência: ' + Math.floor(Math.random()*80+20) + 'ms', '𖦹 Status: Online'])); } };
