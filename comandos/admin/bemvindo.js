'use strict';
/**
 * BEMVINDO (admin) — liga/desliga + legenda personalizada do grupo.
 * Variáveis da legenda: #user (participante), #group (nome do grupo),
 * #membro (nº de membros). @user/{pushname} legados seguem aceitos.
 * Uso: .bemvindo on|off|status
 *      .bemvindo legenda <texto com #user #group #membro>
 *      .bemvindo limparlegenda
 */
module.exports = {
  name: 'bemvindo', aliases: [], category: 'admin', adminOnly: true, groupOnly: true,
  execute: async (ctx) => {
    const { cartao } = require('../../sistema/identidade-visual');
    const P = require('../../sistema/permissoes');
    const g = P.grupoCfg(ctx.chatJid);
    const sub = (ctx.args[0] || '').toLowerCase();
    if (sub === 'on') { g.welcome = true; P.salvarGrupos(); return ctx.reply(cartao('WELCOME ON', ['Boas-vindas ativadas.'])); }
    if (sub === 'off') { g.welcome = false; P.salvarGrupos(); return ctx.reply(cartao('WELCOME OFF', ['Boas-vindas desativadas.'])); }
    if (sub === 'legenda') {
      const texto = String(ctx.argsText || '').replace(/^legenda\s*/i, '').trim();
      if (!texto) return ctx.reply(cartao('WELCOME LEGENDA', ['Uso: ' + ctx.prefix + 'bemvindo legenda <texto>', 'Variáveis: #user #group #membro']));
      if (texto.length > 800) return ctx.reply(cartao('WELCOME LEGENDA', ['Legenda muito longa (máx. 800 caracteres).']));
      g.welcomeMessage = texto; P.salvarGrupos();
      return ctx.reply(cartao('WELCOME LEGENDA', ['Legenda de boas-vindas atualizada neste grupo.', 'Variáveis: #user #group #membro']));
    }
    if (sub === 'limparlegenda' || sub === 'limpar') {
      delete g.welcomeMessage; P.salvarGrupos();
      return ctx.reply(cartao('WELCOME LEGENDA', ['Legenda personalizada removida. Voltando à legenda global.']));
    }
    await ctx.reply(cartao('WELCOME STATUS', [
      '𖦹 Status: ' + (g.welcome === false ? 'OFF' : 'ON'),
      '𖦹 Legenda do grupo: ' + (g.welcomeMessage ? 'personalizada' : 'global'),
      '𖦹 Variáveis: #user #group #membro',
      '𖦹 Uso: ' + ctx.prefix + 'bemvindo on|off|legenda <texto>|limparlegenda'
    ]));
  }
};
