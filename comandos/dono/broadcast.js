'use strict';
module.exports = { name: 'broadcast', aliases: ["bc"], category: 'dono', ownerOnly: true, execute: async (ctx) => {
  const { cartao } = require('../../sistema/identidade-visual');
  if (!ctx.argsText) return ctx.reply(cartao('BROADCAST', ['Uso: ' + ctx.prefix + 'broadcast <mensagem>']));
  const chats = await ctx.sock.groupFetchAllParticipating().catch(() => ({}));
  const alug = require('../../sistema/aluguel');
  let enviados = 0;
  for (const jid of Object.keys(chats)) { if (alug.ativo(jid) || !require('../../sistema/identidade-visual').lerConfig().aluguelObrigatorio) { try { await ctx.sock.sendMessage(jid, { text: '『 改 善 』 K A I Z E N\n\n𖦹 BROADCAST\n\n' + ctx.argsText + '\n\n改善は無限。' }); enviados++; } catch {} } }
  await ctx.reply(cartao('BROADCAST SENT', ['𖦹 Grupos : ' + enviados]));
} };
