'use strict';
module.exports = { name: 'stickerpack', aliases: [], category: 'utils', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('STICKER PACK', ['𖦹 Pack: 『 改 善 』 K A I Z E N'])); } };
