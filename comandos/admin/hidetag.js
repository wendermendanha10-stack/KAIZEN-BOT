'use strict';
module.exports = {
  name: 'hidetag',
  aliases: ['tagoculta'],
  category: 'admin',
  adminOnly: true,
  groupOnly: true,
  execute: async (ctx) => {
    const { cartao } = require('../../sistema/identidade-visual');
    const texto = String(ctx.argsText || '').trim() || 'Atenção, grupo!';
    let meta;
    try { meta = await ctx.sock.groupMetadata(ctx.chatJid); }
    catch { return ctx.reply(cartao('HIDETAG', ['Não foi possível obter os participantes do grupo.'])); }
    const mentions = (meta.participants || [])
      .map(p => p.id || p.lid || p.phoneNumber)
      .filter(Boolean);
    if (!mentions.length) return ctx.reply(cartao('HIDETAG', ['Nenhum participante encontrado.']));
    // Menção REAL (array mentions válido): o WhatsApp notifica todos sem
    // mostrar os @s no texto. Antes o comando só respondia um cartao fake.
    await ctx.sock.sendMessage(ctx.chatJid, { text: texto, mentions });
  }
};
