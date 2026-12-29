'use strict';
const BLOCO = 40; // participantes por mensagem (evita flood/limite do WhatsApp)
const ATRASO_MS = 800;
function dormir(ms) { return new Promise(r => setTimeout(r, ms)); }
module.exports = {
  name: 'totag',
  aliases: ['marcarall', 'tagall'],
  category: 'admin',
  adminOnly: true,
  groupOnly: true,
  execute: async (ctx) => {
    const { cartao } = require('../../sistema/identidade-visual');
    const I = require('../../sistema/identidade');
    const texto = String(ctx.argsText || '').trim() || 'Atenção, grupo!';
    let meta;
    try { meta = await ctx.sock.groupMetadata(ctx.chatJid); }
    catch { return ctx.reply(cartao('TOTAG', ['Não foi possível obter os participantes do grupo.'])); }
    // Baileys 7.3.1: GroupParticipant = Contact { id, lid?, phoneNumber?, name?, notify? }.
    // A menção válida é o JID real (id); o TEXTO nunca exibe LID cru como
    // número — usa o rótulo seguro (PN -> @numero; nome; senão "ID oculto").
    const participantes = (meta.participants || [])
      .map(p => ({ jid: p.id || p.lid || p.phoneNumber || p.jid, p }))
      .filter(x => x.jid);
    if (!participantes.length) return ctx.reply(cartao('TOTAG', ['Nenhum participante encontrado.']));
    let enviadas = 0;
    for (let i = 0; i < participantes.length; i += BLOCO) {
      const bloco = participantes.slice(i, i + BLOCO);
      const rotulos = bloco.map(x => I.rotuloUsuario(x.jid, x.p));
      const cab = i === 0 ? texto : '(continuação)';
      const msg = `『 改 善 』 K A I Z E N\n\n𖦹 AVISO\n\n${cab}\n\n${rotulos.join(' ')}`;
      try {
        await ctx.sock.sendMessage(ctx.chatJid, { text: msg, mentions: bloco.map(x => x.jid) });
        enviadas++;
      } catch (e) {
        return ctx.reply(cartao('TOTAG', [`Falha ao mencionar (${enviadas} mensagem(ns) já enviada(s)).`, String(e.message || e).slice(0, 200)]));
      }
      if (i + BLOCO < participantes.length) await dormir(ATRASO_MS);
    }
    return;
  }
};
