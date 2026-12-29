'use strict';
module.exports = {
  name: 'rankativo',
  aliases: ['atividade', 'topativos'],
  category: 'jogos',
  groupOnly: true,
  execute: async (ctx) => {
    const { cartao } = require('../../sistema/identidade-visual');
    const ident = require('../../sistema/identidade');
    const RA = require('../../sistema/rank-ativo');
    const meta = await ctx.sock.groupMetadata(ctx.chatJid).catch(() => null);
    const stats = RA.estatisticas(ctx.chatJid);
    const top = RA.top(ctx.chatJid, 10);
    const linhas = [
      '𖦹 Ranking dos participantes mais ativos do grupo.',
      `𖦹 Mensagens contadas : ${stats.total}`,
      `𖦹 Participantes ativos: ${stats.participantes}`,
      ''
    ];
    if (!top.length) {
      linhas.push('𖦹 Nenhuma atividade registrada ainda. Envie mensagens no grupo!');
    } else {
      const medalhas = ['🥇', '🥈', '🥉'];
      for (let i = 0; i < top.length; i++) {
        const t = top[i];
        const p = ident.encontrarParticipante(meta, t.jid);
        const rot = ident.rotuloUsuario(t.jid, p);
        linhas.push(`${medalhas[i] || '𖦹'} ${i + 1}. ${rot} — ${t.total} msg${t.total !== 1 ? 's' : ''}`);
      }
      const meu = RA.contar(ctx.chatJid, ctx.userJid);
      linhas.push('', `𖦹 Suas mensagens: ${meu}`);
    }
    return ctx.reply(cartao('RANKING DE ATIVIDADE', linhas));
  }
};
