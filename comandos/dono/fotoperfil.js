'use strict';
module.exports = { name: 'fotoperfil', aliases: [], category: 'dono', ownerOnly: true, execute: async (ctx) => {
  const q = ctx.quotedMsg; const buf = q ? await require('../../sistema/midia').baixarBuffer(ctx.sock, q).catch(() => null) : null;
  if (!buf) return ctx.reply('『 改 善 』 K A I Z E N\n\n𖦹 FOTO PERFIL\n\nResponda a uma imagem com o comando.\n\n改善は無限。');
  try { await ctx.sock.updateProfilePicture(ctx.sock.user.id, buf); await ctx.reply('『 改 善 』 K A I Z E N\n\n𖦹 FOTO PERFIL\n\nFoto de perfil atualizada.\n\n改善は無限。'); }
  catch (e) { await ctx.reply('『 改 善 』 K A I Z E N\n\n𖦹 ERROR\n\n' + e.message.slice(0, 300)); }
} };
