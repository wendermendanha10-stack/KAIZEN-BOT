'use strict';
/**
 * QUIZ por botões (4 alternativas) — motor em sistema/brincadeiras/minigames.js.
 * O fluxo antigo por texto (<resposta>) continua aceito como legado:
 * se houver pergunta ativa e o usuário responder por texto, vale como
 * resposta dele (uma única vez). Nenhum comando foi removido.
 */
const mini = require('../../sistema/brincadeiras/minigames');
module.exports = {
  name: 'quiz', aliases: [], category: 'jogos',
  execute: async (ctx) => {
    const { cartao } = require('../../sistema/identidade-visual');
    const chave = ctx.chatJid + '|quiz';
    const s = mini._sessoes.get(chave);
    const texto = String(ctx.argsText || '').trim();
    if (s && s.tipo === 'quiz' && texto) {
      const norm = (v) => String(v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
      const certaTxt = norm(s.op[s.certaIdx]);
      const quem = String(ctx.userJid || '');
      if (s.respondidas && s.respondidas[quem]) return ctx.reply(cartao('KAIZEN QUIZ', ['𖦹 Você já respondeu esta pergunta.']));
      const idxDigitado = s.op.findIndex(o => norm(o) === norm(texto));
      const acertou = norm(texto) === certaTxt || idxDigitado === s.certaIdx;
      if (s.respondidas) s.respondidas[quem] = acertou ? s.certaIdx : (idxDigitado >= 0 ? idxDigitado : -1);
      if (acertou) {
        try { const { LojaJson } = require('../../sistema/database'); const R = new LojaJson('config/ranking.json', {}); R.dados[ctx.userJid] = (R.dados[ctx.userJid] || 0) + 10; R.salvar(); } catch {}
      }
      return ctx.reply(cartao('KAIZEN QUIZ', [
        acertou ? '𖦹 Correto! +10 pts' : '𖦹 Incorreto.',
        `𖦹 Resposta certa: ${s.op[s.certaIdx]}`
      ]));
    }
    return mini.iniciarQuiz(ctx);
  }
};
