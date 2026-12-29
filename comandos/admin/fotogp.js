'use strict';
module.exports = { name: 'fotogp', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const I = require('../../sistema/identidade');
const q = ctx.quotedMsg; const buf = q ? await require('../../sistema/midia').baixarBuffer(ctx.sock, q).catch(() => null) : null; if (!buf) return ctx.reply(cartao('FOTO GP', ['Responda a uma imagem.'])); try { await ctx.sock.updateProfilePicture(ctx.chatJid, buf); await ctx.reply(cartao('GROUP PICTURE', ['𖦹 Foto do grupo atualizada.'])); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }
} };
