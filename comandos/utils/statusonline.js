'use strict';
module.exports = { name: 'statusonline', aliases: [], category: 'utils', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('STATUS ONLINE', ['𖦹 Online há: ' + Math.floor((Date.now()-global.__kaizenStart)/1000) + 's'])); } };
