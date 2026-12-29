'use strict';
module.exports = { name: 'kick', aliases: ["remover"], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const I = require('../../sistema/identidade');
const alvo = ctx.mentionedJid || ctx.quotedSenderJid; if (!alvo) return ctx.reply(cartao('KICK', ['Marque ou responda a um membro.'])); if (I.mesmoUsuario(alvo, ctx.sock.user.id)) return ctx.reply(cartao('KICK', ['Não posso me remover.'])); try { await ctx.sock.groupParticipantsUpdate(ctx.chatJid, [alvo], 'remove'); await ctx.reply(cartao('KICK DONE', ['𖦹 Membro removido.'])); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }
} };
