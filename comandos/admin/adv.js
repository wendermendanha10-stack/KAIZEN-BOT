'use strict';
module.exports = {
  name: 'adv',
  aliases: ['advertir', 'warn'],
  category: 'admin',
  adminOnly: true,
  groupOnly: true,
  execute: async (ctx) => {
    const { cartao } = require('../../sistema/identidade-visual');
    const P = require('../../sistema/permissoes');
    const I = require('../../sistema/identidade');
    const confirmacoes = require('../../sistema/confirmacoes');

    const alvo = ctx.mentionedJid || ctx.quotedSenderJid;
    if (!alvo) return ctx.reply(cartao('ADV', ['Marque ou responda a um membro.']));

    const ehAdm = ctx.dono || await P.ehAdmin(ctx.sock, ctx.chatJid, ctx.identidade).catch(() => false);
    if (!ehAdm) return ctx.reply(cartao('ACCESS DENIED', ['𖦹 Você precisa ser administrador do grupo.']));

    const meta = await ctx.sock.groupMetadata(ctx.chatJid).catch(() => null);
    const participante = I.encontrarParticipante(meta, alvo);
    const rotulo = I.rotuloUsuario(alvo, participante);
    const motivo = String(ctx.argsText || '').slice(0, 200);
    const idAcao = 'adv:' + alvo + ':' + Date.now();
    const texto = `⚠️ CONFIRMAÇÃO DE ADVERTÊNCIA\n\nVocê deseja realmente advertir ${rotulo}?${motivo ? '\nMotivo: ' + motivo : ''}\nSelecione uma opção abaixo.`;
    const confirmado = await confirmacoes.confirmar(ctx.sock, ctx.chatJid, ctx.userJid, 'CONFIRMAÇÃO DE ADVERTÊNCIA', texto, idAcao, 60000, { btnConfirmar: '✅ Confirmar advertência' });
    if (!confirmado) {
      return ctx.reply(cartao('ADV CANCELADO', ['Advertência cancelada. Nenhuma ação foi executada.']));
    }
    // Revalida permissao e contexto antes de executar (padrao do ban).
    const ehAdm2 = ctx.dono || await P.ehAdmin(ctx.sock, ctx.chatJid, ctx.identidade).catch(() => false);
    if (!ehAdm2) return ctx.reply(cartao('ACCESS DENIED', ['𖦹 Permissão revogada. Advertência não executada.']));
    const r = P.adicionarAdv(ctx.chatJid, alvo, motivo);
    await ctx.reply(cartao('ADVERTÊNCIA', [
      '𖦹 Membro : ' + rotulo,
      '𖦹 Total  : ' + r.count + '/3',
      ...(motivo ? ['𖦹 Motivo : ' + motivo] : [])
    ]));
    if (r.count >= 3) {
      try { await ctx.sock.groupParticipantsUpdate(ctx.chatJid, [alvo], 'remove'); } catch {}
    }
  }
};
