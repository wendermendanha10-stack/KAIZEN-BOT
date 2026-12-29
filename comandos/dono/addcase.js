'use strict';
module.exports = { name: 'addcase', aliases: [], category: 'dono', ownerOnly: true, execute: async (ctx) => {
  const { cartao, enviarComLista } = require('../../sistema/identidade-visual');
  const AC = require('../../sistema/addcase');
  const codigo = ctx.argsText;
  if (!codigo) return ctx.reply(cartao('ADDCASE SYSTEM', ['Uso: ' + ctx.prefix + 'addcase <codigo JavaScript>', 'O codigo deve exportar module.exports = { execute }.']));
  const v = AC.validarCodigo(codigo);
  if (!v.ok) return ctx.reply(cartao('ADDCASE REJECTED', ['𖦹 Motivo: ' + v.erro]));
  // Sessão individual (por usuário) com token + expiração de 5 min.
  // O código original fica preservado na sessão até a confirmação.
  const criada = AC.criarSessao(ctx.identidade || { jid: ctx.userJid, pnJid: ctx.pnJid, lidJid: ctx.lidJid }, codigo, ctx.chatJid);
  if (!criada.ok) return ctx.reply(cartao('ADDCASE REJECTED', ['𖦹 Motivo: ' + criada.erro]));
  const s = criada.sessao;
  const menus = [
    { id: 'addcase:menu:' + s.token + ':principal', title: '🚀 Menu Principal' },
    { id: 'addcase:menu:' + s.token + ':admin', title: '🛡️ MenuAdm' },
    { id: 'addcase:menu:' + s.token + ':dono', title: '👑 MenuDono' },
    { id: 'addcase:menu:' + s.token + ':brincadeiras', title: '🎮 Brincadeiras' }
  ];
  const texto = '『 KAIZEN SYSTEM 』\n\n📂 EM QUAL MENU DESEJA ADICIONAR O COMANDO?\n\nSelecione o menu desejado abaixo.\n\n' +
    menus.map((m, i) => '𖦹 ' + (i + 1) + '. ' + m.title).join('\n') +
    '\n\nResponda com o número ou toque na lista.';
  await enviarComLista(ctx.sock, ctx.chatJid, texto, menus, { tituloSecao: 'Menus' });
} };
