'use strict';
/**
 * criador — informações do criador/proprietário do Kaizen Bot.
 * Dados vindos de sistema/config.json (creatorPhone/creatorInstagram/
 * ownerName), cadastrados a pedido do usuário:
 *   telefone 5521995170027 (também é o ownerNumber/dono) e @wenzx_21.
 * O nome de exibição usa ownerName/creator da config — nenhum nome foi
 * inventado além do que já existia no projeto ("Wender Dev").
 */
module.exports = { name: 'criador', aliases: ['creator', 'dono-info', 'meucriador'], category: 'dono', execute: async (ctx) => {
  const { cartao, lerConfig } = require('../../sistema/identidade-visual');
  const cfg = lerConfig();
  const nome = cfg.ownerName || cfg.creator || 'Criador do Kaizen Bot';
  const telBruto = String(cfg.creatorPhone || cfg.ownerNumber || '').replace(/\D/g, '');
  const telExibir = telBruto.startsWith('55') && telBruto.length > 11 ? telBruto.slice(2) : telBruto;
  const telFmt = telExibir.length >= 10
    ? `(${telExibir.slice(0, 2)}) ${telExibir.slice(2, telExibir.length - 4)}-${telExibir.slice(-4)}`
    : telBruto;
  const insta = String(cfg.creatorInstagram || 'wenzx_21').replace(/^@/, '');
  const linhas = [
    '𖦹 Nome      : ' + nome,
    '𖦹 Telefone  : ' + (telFmt || '-'),
    '𖦹 WhatsApp  : https://wa.me/' + telBruto,
    '𖦹 Instagram : @' + insta,
    '𖦹 Instagram : https://instagram.com/' + insta,
    '𖦹 Sistema   : Kaizen Bot'
  ];
  try {
    await ctx.sock.sendMessage(ctx.chatJid, {
      contacts: {
        displayName: nome,
        contacts: [{ vcard: `BEGIN:VCARD\nVERSION:3.0\nFN:${nome}\nTEL;type=CELL;type=VOICE;waid=${telBruto}:+${telBruto}\nEND:VCARD` }]
      }
    }, { quoted: ctx.msg });
  } catch {}
  return ctx.reply(cartao('CRIADOR', linhas));
} };
