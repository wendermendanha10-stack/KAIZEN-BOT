'use strict';
module.exports = {
  name: 'unban',
  aliases: ['desbanir'],
  category: 'admin',
  adminOnly: true,
  groupOnly: true,
  execute: async (ctx) => {
    const { cartao, enviarComLista } = require('../../sistema/identidade-visual');
    const P = require('../../sistema/permissoes');
    const I = require('../../sistema/identidade');
    const confirmacoes = require('../../sistema/confirmacoes');

    const ehAdm = ctx.dono || await P.ehAdmin(ctx.sock, ctx.chatJid, ctx.identidade).catch(() => false);
    if (!ehAdm) return ctx.reply(cartao('ACCESS DENIED', ['𖦹 Você precisa ser administrador do grupo.']));

    const meta = await ctx.sock.groupMetadata(ctx.chatJid).catch(() => null);
    const banidos = P.listarBanidos(ctx.chatJid);
    if (!banidos.length) {
      return ctx.reply(cartao('UNBAN', [
        'Nenhum banimento registrado neste grupo.',
        'Banimentos feitos pelo comando ban aparecem aqui (mesmo com o usuário fora do grupo).',
        'A blacklist global do bot é um sistema separado e não entra nesta lista.'
      ]));
    }
    // Sem alvo: lista interativa PAGINADA dos banidos REAIS (10 por pagina).
    // Pagina via arg: .unban pagina2 / .unban 2 — nunca corta silenciosamente.
    const alvoDireto = ctx.mentionedJid || ctx.quotedSenderJid;
    let alvo = alvoDireto || null;
    if (!alvo) {
      const pagToken = (ctx.args || []).find(a => /^pag(ina)?\d+$/i.test(a) || /^\d+$/.test(a)) || '1';
      const pagArg = parseInt(String(pagToken).replace(/\D/g, '') || '1', 10);
      const pagina = Number.isFinite(pagArg) && pagArg > 0 ? pagArg : 1;
      const porPag = 10;
      const totalPag = Math.ceil(banidos.length / porPag);
      const inicio = (pagina - 1) * porPag;
      if (inicio >= banidos.length) {
        return ctx.reply(cartao('GERENCIAMENTO DE BANIMENTOS', [`Página ${pagina} não existe (total: ${totalPag}).`, `Uso: ${ctx.prefix}unban pagina1`]));
      }
      const rows = banidos.slice(inicio, inicio + porPag).map((b, i) => {
        const p = I.encontrarParticipante(meta, b.jid);
        const rot = I.rotuloUsuario(b.jid, p);
        return { id: `unban:${b.jid}`, title: `${inicio + i + 1}. ${rot}`.slice(0, 20) };
      });
      const ok = await enviarComLista(ctx.sock, ctx.chatJid,
        `🔓 GERENCIAMENTO DE BANIMENTOS\n\nSelecione o participante que deseja desbanir.\nPágina ${pagina}/${totalPag} (${banidos.length} banido(s) registrado(s)).` + (totalPag > 1 ? `\nPara ver outra página: ${ctx.prefix}unban pagina${pagina < totalPag ? pagina + 1 : 1}` : ''),
        rows, { tituloSecao: 'Banidos' });
      if (!ok) {
        const lista = banidos.slice(inicio, inicio + porPag).map((b, i) => `${inicio + i + 1}. ${I.rotuloUsuario(b.jid, I.encontrarParticipante(meta, b.jid))}`).join('\n');
        await ctx.reply(cartao('GERENCIAMENTO DE BANIMENTOS', ['Selecione o participante que deseja desbanir:', lista, `Uso: ${ctx.prefix}unban @usuário`]));
      }
      return;
    }
    const participante = I.encontrarParticipante(meta, alvo);
    const rotulo = I.rotuloUsuario(alvo, participante);
    const idAcao = 'unban:' + alvo + ':' + Date.now();
    const texto = `🔓 DESBANIR\n\nDeseja remover o banimento de ${rotulo}?\nSelecione uma opção abaixo.`;
    const confirmado = await confirmacoes.confirmar(ctx.sock, ctx.chatJid, ctx.userJid, 'DESBANIR', texto, idAcao, 60000);
    if (!confirmado) {
      return ctx.reply(cartao('UNBAN CANCELADO', ['Operação cancelada. O banimento continua ativo.']));
    }
    const ehAdm2 = ctx.dono || await P.ehAdmin(ctx.sock, ctx.chatJid, ctx.identidade).catch(() => false);
    if (!ehAdm2) return ctx.reply(cartao('ACCESS DENIED', ['𖦹 Permissão revogada. Unban não executado.']));
    const reg = P.removerBanimento(ctx.chatJid, alvo, { por: ctx.userJid });
    if (!reg) {
      return ctx.reply(cartao('UNBAN', ['Este usuário não possui banimento registrado neste grupo.']));
    }
    // Remove SOMENTE o bloqueio associado a ESTE banimento (meta do grupo);
    // blacklist global de outra origem permanece intacta.
    P.removerBlacklistDoBanimento(ctx.chatJid, alvo);
    return ctx.reply(cartao('UNBAN DONE', [
      `𖦹 ${rotulo} desbanido deste grupo.`,
      '𖦹 O usuário já pode solicitar entrada novamente (não será removido automaticamente).',
      '𖦹 O registro histórico do banimento foi preservado.'
    ]));
  }
};
