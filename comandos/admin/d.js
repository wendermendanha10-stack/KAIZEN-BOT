'use strict';
module.exports = { name: 'd', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
  const { cartao } = require('../../sistema/identidade-visual');
  const q = ctx.msg?.message?.extendedTextMessage?.contextInfo;
  const stanzaId = q?.stanzaId; const participant = q?.participant;
  if (!stanzaId) return ctx.reply(cartao('DELETE', ['Responda à mensagem que deseja apagar com /d']));
  try {
    await ctx.sock.sendMessage(ctx.chatJid, { delete: { remoteJid: ctx.chatJid, fromMe: participant === ctx.sock.user.id, id: stanzaId, participant } });
    try { await ctx.sock.sendMessage(ctx.chatJid, { delete: ctx.msg.key }); } catch {}
  } catch (e) { await ctx.reply(cartao('ERROR', [e.message.slice(0, 300)])); }
} };
