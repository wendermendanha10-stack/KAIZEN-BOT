'use strict';
module.exports = {
  name: 'ban',
  aliases: ['banir'],
  category: 'admin',
  adminOnly: true,
  groupOnly: true,
  execute: async (ctx) => {
    const { cartao } = require('../../sistema/identidade-visual');
    const P = require('../../sistema/permissoes');
    const I = require('../../sistema/identidade');
    const confirmacoes = require('../../sistema/confirmacoes');

    // Alvo pode estar FORA do grupo (banimento preventivo por numero):
    // mencionar/responder exige estar no grupo; numero digitado nao.
    const numeroDigitado = ctx.args[0] && /^\d{10,15}$/.test(ctx.args[0].replace(/\D/g, ''));
    const alvo = ctx.mentionedJid || ctx.quotedSenderJid || (numeroDigitado ? ctx.args[0].replace(/\D/g, '') + '@s.whatsapp.net' : null);
    if (!alvo) return ctx.reply(cartao('BAN', ['Marque, responda ou informe o número do usuário.']));

    // Revalida permissao de quem pediu (o processador ja validou; confirma de novo aqui).
    const ehAdm = ctx.dono || await P.ehAdmin(ctx.sock, ctx.chatJid, ctx.identidade).catch(() => false);
    if (!ehAdm) return ctx.reply(cartao('ACCESS DENIED', ['𖦹 Você precisa ser administrador do grupo.']));

    // Nao banir dono nem o proprio bot, nem admin (se possivel verificar).
    const meta = await ctx.sock.groupMetadata(ctx.chatJid).catch(() => null);
    const participantes = meta?.participants || [];
    const alvoInfo = participantes.find(p => (p.id || p.jid || p.lid) === alvo);
    const alvoId = { jid: alvo, pnJid: alvo.endsWith('@s.whatsapp.net') ? alvo : null, lidJid: alvo.endsWith('@lid') ? alvo : null };
    if (P.ehDono(alvoId)) return ctx.reply(cartao('BAN', ['Não é possível banir o proprietário.']));
    const botJid = ctx.sock.user?.id;
    if (botJid && (alvo === botJid.split(':')[0] + '@s.whatsapp.net' || alvo === botJid)) {
      return ctx.reply(cartao('BAN', ['Não é possível banir o próprio bot.']));
    }
    if (alvoInfo && alvoInfo.admin) {
      return ctx.reply(cartao('BAN', ['Não é possível banir um administrador do grupo.']));
    }

    // Rotulo correto: PN -> @numero; LID -> nome do grupo ou "ID oculto".
    // (Antes exibia o LID cru como se fosse telefone: @184125482872964.)
    const rotuloAlvo = I.rotuloUsuario(alvo, alvoInfo);
    const idAcao = 'ban:' + alvo + ':' + Date.now();
    const texto = `⚠️ CONFIRMAÇÃO DE BANIMENTO\n\nVocê realmente deseja banir ${rotuloAlvo}?\nSelecione uma opção abaixo.`;
    const confirmado = await confirmacoes.confirmar(ctx.sock, ctx.chatJid, ctx.userJid, 'CONFIRMAÇÃO DE BANIMENTO', texto, idAcao, 60000);
    if (!confirmado) {
      return ctx.reply(cartao('BAN CANCELADO', ['Banimento cancelado. Nenhuma ação foi executada.']));
    }

    // Confirmado: revalida estado antes de executar (admin ainda vale? alvo ainda no grupo?)
    const ehAdm2 = ctx.dono || await P.ehAdmin(ctx.sock, ctx.chatJid, ctx.identidade).catch(() => false);
    if (!ehAdm2) return ctx.reply(cartao('ACCESS DENIED', ['𖦹 Permissão revogada. Banimento não executado.']));

    // Registro de banimento DO GRUPO (separado da blacklist global):
    // e ele que o .unban usa, mesmo com o usuario fora do grupo.
    P.registrarBanimento(ctx.chatJid, alvo, { por: ctx.userJid });
    P.adicionarBlacklist(alvo, { grupo: ctx.chatJid, por: ctx.userJid });
    let removeu = false;
    let erroRemocao = '';
    try {
      await ctx.sock.groupParticipantsUpdate(ctx.chatJid, [alvo], 'remove');
      removeu = true;
    } catch (e) {
      erroRemocao = String(e.message || e).slice(0, 200);
    }
    const linhas = [`𖦹 Usuário banido: ${rotuloAlvo}`];
    if (removeu) linhas.push('𖦹 Membro removido do grupo.');
    else linhas.push('𖦹 Adicionado à blacklist do bot.', erroRemocao ? `𖦹 Remoção não concluída: ${erroRemocao}` : '𖦹 Remoção não concluída (verifique se o bot é admin).');
    return ctx.reply(cartao('BAN DONE', linhas));
  }
};
