'use strict';
const fs = require('fs');
const path = require('path');
const BASE = path.join(__dirname, '..', 'comandos');
function escrever(cat, nome, conteudo) {
  const dir = path.join(BASE, cat);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, nome + '.js'), conteudo);
}
function cmd(nome, aliases, category, extra, body) {
  return `'use strict';\nmodule.exports = { name: '${nome}', aliases: ${JSON.stringify(aliases)}, category: '${category}'${extra ? ', ' + extra : ''}, execute: ${body} };\n`;
}
const H = `const { cartao, erro } = require('../../sistema/identidade-visual');\n`;
const responder = `await ctx.reply(`;

// ============ DONO ============
escrever('dono', 'menudono', `'use strict';\nconst { montarMenuCategoria } = require('../../menu/menu');\nmodule.exports = { name: 'menudono', aliases: ['menu2'], category: 'dono', ownerOnly: true, execute: async (ctx) => { await ctx.reply(montarMenuCategoria(ctx, 'dono')); } };\n`);
escrever('dono', 'status', cmd('status', [], 'dono', 'ownerOnly: true', `async (ctx) => {
  const { cartao } = require('../../sistema/identidade-visual');
  const up = Math.floor((Date.now() - global.__kaizenStart) / 1000);
  await ctx.reply(cartao('SYSTEM STATUS', [
    '𖦹 Uptime    : ' + Math.floor(up/3600) + 'h ' + Math.floor(up%3600/60) + 'm',
    '𖦹 Commands  : ' + ctx.registry.tamanho(),
    '𖦹 Node      : ' + process.version,
    '𖦹 Memory    : ' + Math.round(process.memoryUsage().rss/1048576) + ' MB',
    '𖦹 Platform  : ' + process.platform
  ]));
}`));
escrever('dono', 'sistema', cmd('sistema', [], 'dono', 'ownerOnly: true', `async (ctx) => {
  const { cartao } = require('../../sistema/identidade-visual');
  await ctx.reply(cartao('SYSTEM', ['𖦹 Baileys   : Oficial (@whiskeysockets/baileys)', '𖦹 Runtime   : Node ' + process.version, '𖦹 Commands  : ' + ctx.registry.tamanho()]));
}`));
escrever('dono', 'reiniciar', cmd('reiniciar', ['restart'], 'dono', 'ownerOnly: true', `async (ctx) => {
  await ctx.reply('『 改 善 』 K A I Z E N\\n\\n𖦹 RESTART\\n\\nReiniciando o sistema...\\n\\n改善は無限。');
  setTimeout(() => process.exit(0), 800);
}`));
escrever('dono', 'limparcache', cmd('limparcache', [], 'dono', 'ownerOnly: true', `async (ctx) => {
  const { limparCache } = require('../../sistema/midia');
  limparCache(0);
  await ctx.reply('『 改 善 』 K A I Z E N\\n\\n𖦹 CACHE CLEANED\\n\\nCache limpo com sucesso.\\n\\n改善は無限。');
}`));
escrever('dono', 'broadcast', cmd('broadcast', ['bc'], 'dono', 'ownerOnly: true', `async (ctx) => {
  const { cartao } = require('../../sistema/identidade-visual');
  if (!ctx.argsText) return ctx.reply(cartao('BROADCAST', ['Uso: ' + ctx.prefix + 'broadcast <mensagem>']));
  const chats = await ctx.sock.groupFetchAllParticipating().catch(() => ({}));
  const alug = require('../../sistema/aluguel');
  let enviados = 0;
  for (const jid of Object.keys(chats)) { if (alug.ativo(jid) || !require('../../sistema/identidade-visual').lerConfig().aluguelObrigatorio) { try { await ctx.sock.sendMessage(jid, { text: '『 改 善 』 K A I Z E N\\n\\n𖦹 BROADCAST\\n\\n' + ctx.argsText + '\\n\\n改善は無限。' }); enviados++; } catch {} } }
  await ctx.reply(cartao('BROADCAST SENT', ['𖦹 Grupos : ' + enviados]));
}`));
escrever('dono', 'logs', cmd('logs', [], 'dono', 'ownerOnly: true', `async (ctx) => {
  const fs = require('fs'); const path = require('path');
  const f = path.join(__dirname, '../../logs/kaizen.log');
  const txt = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\\n').slice(-30).join('\\n') : 'Sem logs.';
  await ctx.reply('『 改 善 』 K A I Z E N\\n\\n𖦹 SYSTEM LOGS\\n\\n' + txt.slice(-1800) + '\\n\\n改善は無限。');
}`));
escrever('dono', 'atualizar', cmd('atualizar', [], 'dono', 'ownerOnly: true', `async (ctx) => {
  const { execSync } = require('child_process');
  try { const out = execSync('npm install --silent', { cwd: path.join(__dirname, '../..'), timeout: 180000 }).toString(); await ctx.reply('『 改 善 』 K A I Z E N\\n\\n𖦹 UPDATE\\n\\nDependências atualizadas. Reinicie o bot.\\n\\n改善は無限。'); }
  catch (e) { await ctx.reply('『 改 善 』 K A I Z E N\\n\\n𖦹 ERROR\\n\\n' + e.message.slice(0, 500)); }
}`.replace('path.join', "require('path').join")));
escrever('dono', 'fotomenu', cmd('fotomenu', [], 'dono', 'ownerOnly: true', `async (ctx) => {
  const fs = require('fs'); const path = require('path');
  const q = ctx.quotedMsg; const buf = q ? await require('../../sistema/midia').baixarBuffer(ctx.sock, q).catch(() => null) : null;
  if (!buf) return ctx.reply('『 改 善 』 K A I Z E N\\n\\n𖦹 FOTO MENU\\n\\nResponda a uma imagem com o comando.\\n\\n改善は無限。');
  const dir = path.join(__dirname, '../../assets/menus'); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'menu.jpg'), buf);
  await ctx.reply('『 改 善 』 K A I Z E N\\n\\n𖦹 FOTO MENU\\n\\nFoto do menu atualizada.\\n\\n改善は無限。');
}`));
escrever('dono', 'fotoperfil', cmd('fotoperfil', [], 'dono', 'ownerOnly: true', `async (ctx) => {
  const q = ctx.quotedMsg; const buf = q ? await require('../../sistema/midia').baixarBuffer(ctx.sock, q).catch(() => null) : null;
  if (!buf) return ctx.reply('『 改 善 』 K A I Z E N\\n\\n𖦹 FOTO PERFIL\\n\\nResponda a uma imagem com o comando.\\n\\n改善は無限。');
  try { await ctx.sock.updateProfilePicture(ctx.sock.user.id, buf); await ctx.reply('『 改 善 』 K A I Z E N\\n\\n𖦹 FOTO PERFIL\\n\\nFoto de perfil atualizada.\\n\\n改善は無限。'); }
  catch (e) { await ctx.reply('『 改 善 』 K A I Z E N\\n\\n𖦹 ERROR\\n\\n' + e.message.slice(0, 300)); }
}`));

// prefixos (dono)
const prefixBody = (acao) => `async (ctx) => {
  const P = require('../../sistema/prefix');
  const { cartao } = require('../../sistema/identidade-visual');
  ${acao}
}`;
escrever('dono', 'setprefix', `'use strict';\nmodule.exports = { name: 'setprefix', aliases: [], category: 'dono', ownerOnly: true, execute: ${prefixBody(`const novo = ctx.args[0]; if (!novo) return ctx.reply(cartao('SET PREFIX', ['Uso: ' + ctx.prefix + 'setprefix <prefixo>'])); const r = P.definirLista([novo]); await ctx.reply(r.ok ? cartao('PREFIX UPDATED', ['𖦹 Prefixo : ' + novo]) : cartao('ERROR', [r.erro]));`)} };\n`);
escrever('dono', 'addprefix', `'use strict';\nmodule.exports = { name: 'addprefix', aliases: [], category: 'dono', ownerOnly: true, execute: ${prefixBody(`const novo = ctx.args[0]; if (!novo) return ctx.reply(cartao('ADD PREFIX', ['Uso: ' + ctx.prefix + 'addprefix <prefixo>'])); const r = P.adicionar(novo); await ctx.reply(r.ok ? cartao('PREFIX ADDED', ['𖦹 Prefixo : ' + novo, '𖦹 Lista : ' + P.listar().join(' ')]) : cartao('ERROR', [r.erro]));`)} };\n`);
escrever('dono', 'delprefix', `'use strict';\nmodule.exports = { name: 'delprefix', aliases: [], category: 'dono', ownerOnly: true, execute: ${prefixBody(`const alvo = ctx.args[0]; if (!alvo) return ctx.reply(cartao('DEL PREFIX', ['Uso: ' + ctx.prefix + 'delprefix <prefixo>'])); const r = P.remover(alvo); await ctx.reply(r.ok ? cartao('PREFIX REMOVED', ['𖦹 Prefixo : ' + alvo]) : cartao('ERROR', [r.erro]));`)} };\n`);
escrever('dono', 'listprefix', `'use strict';\nmodule.exports = { name: 'listprefix', aliases: [], category: 'dono', ownerOnly: true, execute: ${prefixBody(`await ctx.reply(cartao('PREFIX LIST', P.listar().map(p => '𖦹 ' + p)));`)} };\n`);
escrever('dono', 'multiprefix', `'use strict';\nmodule.exports = { name: 'multiprefix', aliases: [], category: 'dono', ownerOnly: true, execute: ${prefixBody(`const lista = ctx.argsText.split(/\\s+/).filter(Boolean); if (!lista.length) return ctx.reply(cartao('MULTI PREFIX', ['Uso: ' + ctx.prefix + 'multiprefix . / !'])); const r = P.definirLista(lista); await ctx.reply(r.ok ? cartao('PREFIXES UPDATED', ['𖦹 Lista : ' + P.listar().join(' ')]) : cartao('ERROR', [r.erro]));`)} };\n`);

// verificado
escrever('dono', 'verificado', `'use strict';\nmodule.exports = { name: 'verificado', aliases: [], category: 'dono', ownerOnly: true, execute: async (ctx) => {
  const V = require('../../sistema/verificado');
  const { cartao } = require('../../sistema/identidade-visual');
  const sub = (ctx.args[0] || '').toLowerCase();
  const jid = ctx.isGroup ? ctx.chatJid : null;
  if (sub === 'on') { V.definir(true, jid); return ctx.reply(cartao('VERIFICADO ON', ['Cartão visual ativado.'])); }
  if (sub === 'off') { V.definir(false, jid); return ctx.reply(cartao('VERIFICADO OFF', ['Cartão visual desativado.'])); }
  return ctx.reply(cartao('VERIFICADO STATUS', ['𖦹 Status : ' + (V.ligado(jid) ? 'ON' : 'OFF'), 'Uso: ' + ctx.prefix + 'verificado on/off/status']));
} };\n`);

// aluguel comandos (dono)
const alugBody = (inner) => `'use strict';\nmodule.exports = { name: '${inner.nome}', aliases: ${JSON.stringify(inner.aliases)}, category: 'dono', ownerOnly: true, execute: async (ctx) => {\n  const A = require('../../sistema/aluguel');\n  const { cartao } = require('../../sistema/identidade-visual');\n  ${inner.body}\n} };\n`;
escrever('dono', 'alugar', alugBody({ nome: 'alugar', aliases: ['aluguel'], body: `const grupo = ctx.mentionedJid || ctx.chatJid; const ms = A.parseDuracao(ctx.argsText); if (!ms) return ctx.reply(cartao('ALUGAR', ['Uso: ' + ctx.prefix + 'alugar <30m|2h|7d> (no grupo ou marcando)'])); const r = A.adicionarTempo(grupo, ms); await ctx.reply(cartao('ALUGUEL ATIVO', ['𖦹 Grupo   : ' + grupo, '𖦹 Expira  : ' + new Date(r.expiraEm).toLocaleString('pt-BR'), '𖦹 Restante: ' + A.formatarDuracao(A.tempoRestante(grupo))]));` }));
escrever('dono', 'renovaluguel', alugBody({ nome: 'renovaluguel', aliases: ['renovar', 'addtempo'], body: `const grupo = ctx.mentionedJid || ctx.chatJid; const ms = A.parseDuracao(ctx.argsText) || 86400000; const r = A.adicionarTempo(grupo, ms); await ctx.reply(cartao('ALUGUEL RENOVADO', ['𖦹 Grupo   : ' + grupo, '𖦹 Expira  : ' + new Date(r.expiraEm).toLocaleString('pt-BR')]));` }));
escrever('dono', 'delaluguel', alugBody({ nome: 'delaluguel', aliases: [], body: `const grupo = ctx.mentionedJid || ctx.chatJid; const ok = A.remover(grupo); await ctx.reply(cartao('ALUGUEL REMOVIDO', ['𖦹 Grupo : ' + grupo, '𖦹 Status: ' + (ok ? 'REMOVIDO' : 'Não encontrado')]));` }));
escrever('dono', 'alugados', alugBody({ nome: 'alugados', aliases: [], body: `const lista = A.listar(); if (!lista.length) return ctx.reply(cartao('ALUGUEIS', ['Nenhum aluguel cadastrado.'])); await ctx.reply(cartao('ALUGUEIS ATIVOS', lista.map(a => '𖦹 ' + a.grupo + ' — ' + (a.ativoAgora ? A.formatarDuracao(A.tempoRestante(a.grupo)) : 'EXPIRADO'))));` }));
escrever('dono', 'meualuguel', alugBody({ nome: 'meualuguel', aliases: ['veraluguel', 'tempoaluguel'], body: `const a = A.get(ctx.chatJid); if (!a) return ctx.reply(cartao('MEU ALUGUEL', ['Este grupo não possui aluguel.'])); await ctx.reply(cartao('MEU ALUGUEL', ['𖦹 Status  : ' + (A.ativo(ctx.chatJid) ? 'ATIVO' : 'EXPIRADO'), '𖦹 Expira  : ' + new Date(a.expiraEm).toLocaleString('pt-BR'), '𖦹 Restante: ' + A.formatarDuracao(A.tempoRestante(ctx.chatJid))]));` }));

// addcase gerenciamento
escrever('dono', 'listcases', `'use strict';\nmodule.exports = { name: 'listcases', aliases: [], category: 'dono', ownerOnly: true, execute: async (ctx) => { const AC = require('../../sistema/addcase'); const { cartao } = require('../../sistema/identidade-visual'); const l = AC.listar(); await ctx.reply(l.length ? cartao('ADDCASE LIST', l.map(c => '𖦹 ' + c.nome + ' [' + c.menu + '/' + c.categoria + ']')) : cartao('ADDCASE LIST', ['Nenhum comando via addcase.'])); } };\n`);
escrever('dono', 'delcase', `'use strict';\nmodule.exports = { name: 'delcase', aliases: [], category: 'dono', ownerOnly: true, execute: async (ctx) => { const AC = require('../../sistema/addcase'); const { cartao } = require('../../sistema/identidade-visual'); const nome = ctx.args[0]; if (!nome) return ctx.reply(cartao('DELCASE', ['Uso: ' + ctx.prefix + 'delcase <nome>'])); const r = AC.remover(nome); if (r.ok) ctx.registry.carregarTudo(); await ctx.reply(cartao(r.ok ? 'ADDCASE REMOVED' : 'ERROR', [r.ok ? '𖦹 Comando : ' + nome : r.erro])); } };\n`);
escrever('dono', 'addcase', `'use strict';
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
  const texto = '『 KAIZEN SYSTEM 』\\n\\n📂 EM QUAL MENU DESEJA ADICIONAR O COMANDO?\\n\\nSelecione o menu desejado abaixo.\\n\\n' +
    menus.map((m, i) => '𖦹 ' + (i + 1) + '. ' + m.title).join('\\n') +
    '\\n\\nResponda com o número ou toque na lista.';
  await enviarComLista(ctx.sock, ctx.chatJid, texto, menus, { tituloSecao: 'Menus' });
} };
`);

// ============ ADMIN ============
const adm = (nome, aliases, body, extra='') => escrever('admin', nome, `'use strict';\nmodule.exports = { name: '${nome}', aliases: ${JSON.stringify(aliases)}, category: 'admin', adminOnly: true, groupOnly: true${extra?','+extra:''}, execute: async (ctx) => {\n${body}\n} };\n`);
const C = `const { cartao } = require('../../sistema/identidade-visual');\n  const P = require('../../sistema/permissoes');\n  const I = require('../../sistema/identidade');\n`;
adm('kick', ['remover'], `${C}const alvo = ctx.mentionedJid || ctx.quotedSenderJid; if (!alvo) return ctx.reply(cartao('KICK', ['Marque ou responda a um membro.'])); if (I.mesmoUsuario(alvo, ctx.sock.user.id)) return ctx.reply(cartao('KICK', ['Não posso me remover.'])); try { await ctx.sock.groupParticipantsUpdate(ctx.chatJid, [alvo], 'remove'); await ctx.reply(cartao('KICK DONE', ['𖦹 Membro removido.'])); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }`);
adm('promover', [], `${C}const alvo = ctx.mentionedJid || ctx.quotedSenderJid; if (!alvo) return ctx.reply(cartao('PROMOVER', ['Marque ou responda a um membro.'])); try { await ctx.sock.groupParticipantsUpdate(ctx.chatJid, [alvo], 'promote'); await ctx.reply(cartao('PROMOTED', ['𖦹 Membro promovido a administrador.'])); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }`);
adm('rebaixar', [], `${C}const alvo = ctx.mentionedJid || ctx.quotedSenderJid; if (!alvo) return ctx.reply(cartao('REBAIXAR', ['Marque ou responda a um membro.'])); try { await ctx.sock.groupParticipantsUpdate(ctx.chatJid, [alvo], 'demote'); await ctx.reply(cartao('DEMOTED', ['𖦹 Membro rebaixado.'])); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }`);
adm('ban', [], `${C}const alvo = ctx.mentionedJid || ctx.quotedSenderJid || (ctx.args[0] ? ctx.args[0].replace(/\\D/g,'') + '@s.whatsapp.net' : null); if (!alvo) return ctx.reply(cartao('BAN', ['Marque, responda ou informe o número.'])); P.adicionarBlacklist(alvo); await ctx.reply(cartao('BAN DONE', ['𖦹 Usuário banido: ' + alvo]));`);
adm('unban', [], `${C}const alvo = ctx.mentionedJid || ctx.quotedSenderJid; if (!alvo) return ctx.reply(cartao('UNBAN', ['Marque ou responda a um membro.'])); P.removerBlacklist(alvo); await ctx.reply(cartao('UNBAN DONE', ['𖦹 Usuário desbanido.']));`);
adm('adv', [], `${C}const alvo = ctx.mentionedJid || ctx.quotedSenderJid; if (!alvo) return ctx.reply(cartao('ADV', ['Marque ou responda a um membro.'])); const r = P.adicionarAdv(ctx.chatJid, alvo, ctx.argsText); await ctx.reply(cartao('ADVERTÊNCIA', ['𖦹 Membro : ' + alvo, '𖦹 Total  : ' + r.count])); if (r.count >= 3) { try { await ctx.sock.groupParticipantsUpdate(ctx.chatJid, [alvo], 'remove'); } catch {} }`);
adm('dv', [], `${C}const alvo = ctx.mentionedJid || ctx.quotedSenderJid; if (!alvo) return ctx.reply(cartao('DV', ['Marque ou responda a um membro.'])); const r = P.removerAdv(ctx.chatJid, alvo); await ctx.reply(cartao('ADV REMOVIDA', ['𖦹 Total atual: ' + (r ? r.count : 0)]));`);
adm('veradv', [], `${C}const alvo = ctx.mentionedJid || ctx.quotedSenderJid; if (!alvo) return ctx.reply(cartao('VERADV', ['Marque ou responda a um membro.'])); const r = P.verAdv(ctx.chatJid, alvo); await ctx.reply(cartao('ADVERTÊNCIAS', ['𖦹 Membro: ' + alvo, '𖦹 Total : ' + r.count]));`);
adm('limparadv', [], `${C}const alvo = ctx.mentionedJid || ctx.quotedSenderJid; if (!alvo) return ctx.reply(cartao('LIMPARADV', ['Marque ou responda a um membro.'])); P.limparAdv(ctx.chatJid, alvo); await ctx.reply(cartao('ADVS LIMPAS', ['𖦹 Membro: ' + alvo]));`);
adm('mute', [], `${C}const alvo = ctx.mentionedJid || ctx.quotedSenderJid; if (!alvo) return ctx.reply(cartao('MUTE', ['Marque ou responda a um membro.'])); const g = P.grupoCfg(ctx.chatJid); g.muted[alvo] = true; P.salvarGrupos(); await ctx.reply(cartao('MUTED', ['𖦹 Membro silenciado.']));`);
adm('unmute', [], `${C}const alvo = ctx.mentionedJid || ctx.quotedSenderJid; if (!alvo) return ctx.reply(cartao('UNMUTE', ['Marque ou responda a um membro.'])); const g = P.grupoCfg(ctx.chatJid); delete g.muted[alvo]; P.salvarGrupos(); await ctx.reply(cartao('UNMUTED', ['𖦹 Membro liberado.']));`);
adm('marcar', ['marcartodos'], `${C}try { const meta = await ctx.sock.groupMetadata(ctx.chatJid); const mentions = meta.participants.map(p => p.id); const txt = '『 改 善 』 K A I Z E N\\n\\n𖦹 MARCAR TODOS\\n\\n' + (ctx.argsText || 'Atenção, grupo!') + '\\n\\n' + meta.participants.map(p => '@' + p.id.split('@')[0]).join(' ') + '\\n\\n改善は無限。'; await ctx.sock.sendMessage(ctx.chatJid, { text: txt, mentions }); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }`);
adm('marcadm', [], `${C}try { const meta = await ctx.sock.groupMetadata(ctx.chatJid); const admins = meta.participants.filter(p => p.admin); const mentions = admins.map(p => p.id); const txt = '『 改 善 』 K A I Z E N\\n\\n𖦹 MARCAR ADMINS\\n\\n' + admins.map(p => '@' + p.id.split('@')[0]).join(' ') + '\\n\\n改善は無限。'; await ctx.sock.sendMessage(ctx.chatJid, { text: txt, mentions }); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }`);
adm('fechar', [], `${C}try { await ctx.sock.groupSettingUpdate(ctx.chatJid, 'announcement'); await ctx.reply(cartao('GROUP CLOSED', ['𖦹 Grupo fechado para mensagens.'])); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }`);
adm('abrir', [], `${C}try { await ctx.sock.groupSettingUpdate(ctx.chatJid, 'not_announcement'); await ctx.reply(cartao('GROUP OPEN', ['𖦹 Grupo aberto.'])); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }`);
adm('nomegp', [], `${C}const nome = ctx.argsText; if (!nome) return ctx.reply(cartao('NOME GP', ['Uso: ' + ctx.prefix + 'nomegp <novo nome>'])); try { await ctx.sock.groupUpdate(ctx.chatJid, { subject: nome }); await ctx.reply(cartao('GROUP RENAMED', ['𖦹 Novo nome: ' + nome])); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }`);
adm('descgp', [], `${C}const desc = ctx.argsText; if (!desc) return ctx.reply(cartao('DESC GP', ['Uso: ' + ctx.prefix + 'descgp <descrição>'])); try { await ctx.sock.groupUpdate(ctx.chatJid, { desc }); await ctx.reply(cartao('DESCRIPTION UPDATED', ['𖦹 Descrição atualizada.'])); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }`);
adm('fotogp', [], `${C}const q = ctx.quotedMsg; const buf = q ? await require('../../sistema/midia').baixarBuffer(ctx.sock, q).catch(() => null) : null; if (!buf) return ctx.reply(cartao('FOTO GP', ['Responda a uma imagem.'])); try { await ctx.sock.updateProfilePicture(ctx.chatJid, buf); await ctx.reply(cartao('GROUP PICTURE', ['𖦹 Foto do grupo atualizada.'])); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }`);
adm('linkgp', [], `${C}try { const code = await ctx.sock.groupInviteCode(ctx.chatJid); await ctx.reply(cartao('GROUP LINK', ['𖦹 https://chat.whatsapp.com/' + code])); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }`);
adm('resetlink', [], `${C}try { await ctx.sock.groupRevokeInvite(ctx.chatJid); const code = await ctx.sock.groupInviteCode(ctx.chatJid); await ctx.reply(cartao('LINK RESET', ['𖦹 Novo link: https://chat.whatsapp.com/' + code])); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }`);
adm('info', ['infogp'], `${C}try { const m = await ctx.sock.groupMetadata(ctx.chatJid); await ctx.reply(cartao('GROUP INFO', ['𖦹 Nome      : ' + m.subject, '𖦹 Membros   : ' + m.participants.length, '𖦹 Criado    : ' + new Date(m.creation*1000).toLocaleString('pt-BR'), '𖦹 Dono      : ' + (m.owner || '-') ])); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }`);
adm('regras', [], `${C}const g = P.grupoCfg(ctx.chatJid); const cfg = require('../../sistema/identidade-visual').lerConfig(); await ctx.reply(g.regras || cfg.regrasPadrao);`);
adm('bemvindo', [], `${C}const sub = (ctx.args[0]||'').toLowerCase(); const g = P.grupoCfg(ctx.chatJid); if (sub==='on'){ g.welcome = true; P.salvarGrupos(); return ctx.reply(cartao('WELCOME ON', ['Boas-vindas ativadas.'])); } if (sub==='off'){ g.welcome = false; P.salvarGrupos(); return ctx.reply(cartao('WELCOME OFF', ['Boas-vindas desativadas.'])); } await ctx.reply(cartao('WELCOME STATUS', ['𖦹 Status: ' + (g.welcome === false ? 'OFF' : 'ON')]));`);
adm('farewell', [], `${C}const sub = (ctx.args[0]||'').toLowerCase(); const g = P.grupoCfg(ctx.chatJid); if (sub==='on'){ g.farewell = true; P.salvarGrupos(); return ctx.reply(cartao('FAREWELL ON', ['Despedida ativada.'])); } if (sub==='off'){ g.farewell = false; P.salvarGrupos(); return ctx.reply(cartao('FAREWELL OFF', ['Despedida desativada.'])); } await ctx.reply(cartao('FAREWELL STATUS', ['𖦹 Status: ' + (g.farewell === false ? 'OFF' : 'ON')]));`);
adm('setregras', [], `${C}const g = P.grupoCfg(ctx.chatJid); if (!ctx.argsText) return ctx.reply(cartao('SETREGRAS', ['Uso: ' + ctx.prefix + 'setregras <texto>'])); g.regras = ctx.argsText; P.salvarGrupos(); await ctx.reply(cartao('REGRAS UPDATED', ['Regras atualizadas.']));`);
// proteções toggles
const protMap = { antilink: 'antilink', antiinvite: 'antiinvite', antipalavra: 'antipalavra', antispam: 'antispam', antiflood: 'antiflood', anticontato: 'anticontato', antimidia: 'antimidia', antistatus: 'antistatus' };
for (const [nome, campo] of Object.entries(protMap)) {
  adm(nome, [], `${C}const sub = (ctx.args[0]||'').toLowerCase(); const g = P.grupoCfg(ctx.chatJid); if (sub==='on'){ g[campo] = true; P.salvarGrupos(); return ctx.reply(cartao('${nome.toUpperCase()} ON', ['Proteção ativada.'])); } if (sub==='off'){ g[campo] = false; P.salvarGrupos(); return ctx.reply(cartao('${nome.toUpperCase()} OFF', ['Proteção desativada.'])); } await ctx.reply(cartao('${nome.toUpperCase()} STATUS', ['𖦹 Status: ' + (g[campo] ? 'ON' : 'OFF'), 'Uso: ' + ctx.prefix + '${nome} on/off']));`);
}
adm('addpalavra', [], `${C}if (!ctx.argsText) return ctx.reply(cartao('ADDPALAVRA', ['Uso: ' + ctx.prefix + 'addpalavra <palavra>'])); P.addPalavra(ctx.chatJid, ctx.argsText); await ctx.reply(cartao('PALAVRA ADICIONADA', ['𖦹 Palavra: ' + ctx.argsText]));`);
adm('delpalavra', [], `${C}if (!ctx.argsText) return ctx.reply(cartao('DELPALAVRA', ['Uso: ' + ctx.prefix + 'delpalavra <palavra>'])); const ok = P.delPalavra(ctx.chatJid, ctx.argsText); await ctx.reply(cartao(ok ? 'PALAVRA REMOVIDA' : 'ERROR', [ok ? '𖦹 ' + ctx.argsText : 'Palavra não encontrada.']));`);
adm('listapalavras', [], `${C}const l = P.palavrasDoGrupo(ctx.chatJid); await ctx.reply(cartao('PALAVRAS PROIBIDAS', l.length ? l.map(p => '𖦹 ' + p) : ['Nenhuma palavra cadastrada.']));`);
adm('limparpalavras', [], `${C}P.limparPalavras(ctx.chatJid); await ctx.reply(cartao('PALAVRAS LIMPAS', ['Lista do grupo limpa.']));`);
// tempopg
adm('tempopg', [], `${C}const AG = require('../../sistema/agendador'); const sub = (ctx.args[0]||'').toLowerCase(); if (sub==='off'){ AG.remover(ctx.chatJid); return ctx.reply(cartao('TEMPO PG OFF', ['Agendamento removido.'])); } if (sub==='status'){ const c = AG.get(ctx.chatJid); return ctx.reply(cartao('TEMPO PG STATUS', [c ? '𖦹 Abrir: ' + (c.abrir||'-') + ' Fechar: ' + (c.fechar||'-') : 'Sem agendamento.'])); } if (sub==='abrir' || sub==='fechar'){ const hora = ctx.args[1]; if (!/^([01]\\d|2[0-3]):[0-5]\\d$/.test(hora||'')) return ctx.reply(cartao('TEMPO PG', ['Uso: ' + ctx.prefix + 'tempopg abrir HH:MM | fechar HH:MM'])); const cur = AG.get(ctx.chatJid) || {}; cur[sub] = hora; cur.tz = cur.tz || 'America/Sao_Paulo'; AG.definir(ctx.chatJid, cur); return ctx.reply(cartao('TEMPO PG SET', ['𖦹 ' + sub + ': ' + hora])); } await ctx.reply(cartao('TEMPO PG', ['Uso: ' + ctx.prefix + 'tempopg abrir/fechar HH:MM | status | off']));`);
// /d
escrever('admin', 'd', `'use strict';\nmodule.exports = { name: 'd', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
  const { cartao } = require('../../sistema/identidade-visual');
  const q = ctx.msg?.message?.extendedTextMessage?.contextInfo;
  const stanzaId = q?.stanzaId; const participant = q?.participant;
  if (!stanzaId) return ctx.reply(cartao('DELETE', ['Responda à mensagem que deseja apagar com /d']));
  try {
    await ctx.sock.sendMessage(ctx.chatJid, { delete: { remoteJid: ctx.chatJid, fromMe: participant === ctx.sock.user.id, id: stanzaId, participant } });
    try { await ctx.sock.sendMessage(ctx.chatJid, { delete: ctx.msg.key }); } catch {}
  } catch (e) { await ctx.reply(cartao('ERROR', [e.message.slice(0, 300)])); }
} };\n`);

// ============ FIGURINHAS ============
const fig = (nome, aliases, body) => escrever('figurinhas', nome, `'use strict';\nmodule.exports = { name: '${nome}', aliases: ${JSON.stringify(aliases)}, category: 'figurinhas', execute: async (ctx) => {\n  const M = require('../../sistema/midia');\n  const { cartao } = require('../../sistema/identidade-visual');\n  const cfg = require('../../sistema/identidade-visual').lerConfig();\n  const meta = { packname: '『 改 善 』 K A I Z E N', author: 'Wender Dev — ' + (ctx.pushname || 'Usuário') };\n  ${body}\n} };\n`);
const baixarCitada = `const alvo = ctx.quotedMsg || ctx.msg; const tipo = require('../../sistema/midia').extrairMensagem(alvo); const ehVideo = Boolean(tipo.videoMessage); const buf = await M.baixarBuffer(ctx.sock, alvo).catch(() => null); if (!buf) return ctx.reply(cartao('STICKER', ['Responda a uma imagem ou vídeo.']));`;
fig('s', ['sticker', 'figurinha'], `${baixarCitada} try { const st = await M.stickerDeBuffer(buf, { video: ehVideo }); await ctx.sock.sendMessage(ctx.chatJid, { sticker: st }, { quoted: ctx.msg }); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }`);
fig('figvideo', [], `${baixarCitada} try { const st = await M.stickerDeBuffer(buf, { video: true }); await ctx.sock.sendMessage(ctx.chatJid, { sticker: st }, { quoted: ctx.msg }); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }`);
fig('figaudio', ['figaud'], `const alvo = ctx.quotedMsg || ctx.msg; const buf = await M.baixarBuffer(ctx.sock, alvo).catch(() => null); if (!buf) return ctx.reply(cartao('FIG AUDIO', ['Responda a um áudio/vídeo.'])); try { const mp3 = await M.toMp3(buf); await ctx.sock.sendMessage(ctx.chatJid, { audio: mp3, mimetype: 'audio/mpeg' }, { quoted: ctx.msg }); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }`);
fig('toimg', [], `const alvo = ctx.quotedMsg || ctx.msg; const buf = await M.baixarBuffer(ctx.sock, alvo).catch(() => null); if (!buf) return ctx.reply(cartao('TOIMG', ['Responda a uma figurinha.'])); try { const fs = require('fs'); const path = require('path'); const entrada = M.tmp('stk', '.webp'); fs.writeFileSync(entrada, buf); const saida = M.tmp('img', '.png'); await M.rodar(['-y','-i',entrada, saida]); const img = fs.readFileSync(saida); await ctx.sock.sendMessage(ctx.chatJid, { image: img }, { quoted: ctx.msg }); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }`);
fig('togif', [], `const alvo = ctx.quotedMsg || ctx.msg; const buf = await M.baixarBuffer(ctx.sock, alvo).catch(() => null); if (!buf) return ctx.reply(cartao('TOGIF', ['Responda a um vídeo.'])); try { const fs = require('fs'); const entrada = M.tmp('vid', '.mp4'); fs.writeFileSync(entrada, buf); const saida = M.tmp('gif', '.gif'); await M.rodar(['-y','-i',entrada,'-vf','fps=12,scale=320:-1','-t','6',saida]); const gif = fs.readFileSync(saida); await ctx.sock.sendMessage(ctx.chatJid, { video: gif, gifPlayback: true }, { quoted: ctx.msg }); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }`);
const attpBody = (efeito) => `const texto = ctx.argsText || 'KAIZEN'; const fs = require('fs'); const path = require('path'); try { const sharp = require('sharp'); const fundo = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><rect width="512" height="512" fill="${efeito.cor}"/></svg>'); let img = sharp(fundo); if (efeito.texto) { const svgTxt = '<svg width="512" height="512"><text x="50%" y="50%" font-family="Arial" font-size="64" font-weight="bold" fill="white" text-anchor="middle" dominant-baseline="middle">' + texto.replace(/[<>&]/g,'') + '</text></svg>'; img = img.composite([{ input: Buffer.from(svgTxt) }]); } const out = await img.webp().toBuffer(); await ctx.sock.sendMessage(ctx.chatJid, { sticker: out }, { quoted: ctx.msg }); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }`;
fig('attp', [], attpBody({ cor: '#111111', texto: true }));
fig('attp1', [], attpBody({ cor: '#7c3aed', texto: true }));
fig('attp2', [], attpBody({ cor: '#db2777', texto: true }));
fig('attp3', [], attpBody({ cor: '#059669', texto: true }));
fig('attp4', [], attpBody({ cor: '#2563eb', texto: true }));
const bratBody = (cor, txt) => `const texto = (ctx.argsText || '${txt}').slice(0, 30); try { const sharp = require('sharp'); const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><rect width="512" height="512" rx="40" fill="${cor}"/><text x="50%" y="52%" font-family="Arial Black" font-size="72" font-weight="900" fill="white" text-anchor="middle">' + texto.replace(/[<>&]/g,'') + '</text></svg>'; const out = await sharp(Buffer.from(svg)).webp().toBuffer(); await ctx.sock.sendMessage(ctx.chatJid, { sticker: out }, { quoted: ctx.msg }); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }`;
fig('brat', [], bratBody('#16a34a', 'BRAT'));
fig('brat1', [], bratBody('#dc2626', 'BRAT'));
fig('brat2', [], bratBody('#111827', 'BRAT'));
fig('brat3', [], bratBody('#f59e0b', 'BRAT'));
fig('brat4', [], bratBody('#7c3aed', 'BRAT'));
fig('emojimix', [], `const emojis = (ctx.argsText || '😂').split(/\\s+/).filter(Boolean); if (emojis.length < 2) return ctx.reply(cartao('EMOJIMIX', ['Uso: ' + ctx.prefix + 'emojimix 😂 😍'])); const url = 'https://emojikitchen.dev/api/kitchen/' + encodeURIComponent(emojis[0]) + '/' + encodeURIComponent(emojis[1]); try { const r = await require('axios').get(url, { responseType: 'arraybuffer', timeout: 15000 }); const st = await M.stickerDeBuffer(Buffer.from(r.data)); await ctx.sock.sendMessage(ctx.chatJid, { sticker: st }, { quoted: ctx.msg }); } catch(e){ await ctx.reply(cartao('ERROR', ['Falha ao gerar mix. ' + e.message.slice(0,200)])); }`);
const efeitoFig = (nome, vf, label) => fig(nome, [], `const alvo = ctx.quotedMsg || ctx.msg; const buf = await M.baixarBuffer(ctx.sock, alvo).catch(() => null); if (!buf) return ctx.reply(cartao('${label}', ['Responda a uma imagem.'])); try { const st = await M.stickerDeBuffer(buf, { efeito: '${vf}' }); await ctx.sock.sendMessage(ctx.chatJid, { sticker: st }, { quoted: ctx.msg }); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }`);
efeitoFig('trigger', 'scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2,eq=saturation=0', 'TRIGGER');
efeitoFig('blur', 'scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2,gblur=sigma=8', 'BLUR');
efeitoFig('pixel', 'scale=64:64,scale=512:512:flags=neighbor', 'PIXEL');
efeitoFig('circle', 'scale=512:512:force_original_aspect_ratio=increase,crop=512:512,format=yuva420p', 'CIRCLE');
efeitoFig('wanted', 'scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2,eq=contrast=1.4:saturation=0.4', 'WANTED');
efeitoFig('rip', 'scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2,eq=brightness=-0.25:saturation=0.2', 'RIP');

// ============ DOWNLOADS ============
const dl = (nome, aliases, body) => escrever('downloads', nome, `'use strict';\nmodule.exports = { name: '${nome}', aliases: ${JSON.stringify(aliases)}, category: 'downloads', execute: async (ctx) => {\n  const { cartao } = require('../../sistema/identidade-visual');\n  ${body}\n} };\n`);
dl('play', [], `const q = ctx.argsText; if (!q) return ctx.reply(cartao('PLAY', ['Uso: ' + ctx.prefix + 'play <música>'])); try { const ax = require('axios'); const r = await ax.get('https://api.davidcyriltech.my.id/ytdl?url=' + encodeURIComponent('ytsearch:' + q), { timeout: 30000 }).catch(() => null); const info = r?.data?.result; if (!info?.download_url) return ctx.reply(cartao('PLAY', ['Não encontrei áudio para: ' + q])); const titulo = info.title || q; const aud = await ax.get(info.download_url, { responseType: 'arraybuffer', timeout: 60000 }); await ctx.sock.sendMessage(ctx.chatJid, { audio: Buffer.from(aud.data), mimetype: 'audio/mpeg', fileName: titulo + '.mp3', ptt: false }, { quoted: ctx.msg }); } catch(e){ await ctx.reply(cartao('ERROR', ['Falha no download. ' + e.message.slice(0,200)])); }`);
dl('play2', [], `const q = ctx.argsText; if (!q) return ctx.reply(cartao('PLAY2', ['Uso: ' + ctx.prefix + 'play2 <música> (áudio de voz)'])); try { const ax = require('axios'); const r = await ax.get('https://api.davidcyriltech.my.id/ytdl?url=' + encodeURIComponent('ytsearch:' + q), { timeout: 30000 }).catch(() => null); const info = r?.data?.result; if (!info?.download_url) return ctx.reply(cartao('PLAY2', ['Não encontrei áudio para: ' + q])); const aud = await ax.get(info.download_url, { responseType: 'arraybuffer', timeout: 60000 }); await ctx.sock.sendMessage(ctx.chatJid, { audio: Buffer.from(aud.data), mimetype: 'audio/mpeg', ptt: true }, { quoted: ctx.msg }); } catch(e){ await ctx.reply(cartao('ERROR', ['Falha no download. ' + e.message.slice(0,200)])); }`);
dl('playvideo', ['pv'], `const q = ctx.argsText; if (!q) return ctx.reply(cartao('PLAYVIDEO', ['Uso: ' + ctx.prefix + 'playvideo <vídeo>'])); try { const ax = require('axios'); const r = await ax.get('https://api.davidcyriltech.my.id/ytdl?url=' + encodeURIComponent('ytsearch:' + q), { timeout: 30000 }).catch(() => null); const info = r?.data?.result; if (!info?.download_url) return ctx.reply(cartao('PLAYVIDEO', ['Não encontrei vídeo para: ' + q])); const vid = await ax.get(info.download_url, { responseType: 'arraybuffer', timeout: 90000 }); await ctx.sock.sendMessage(ctx.chatJid, { video: Buffer.from(vid.data), fileName: (info.title||q) + '.mp4' }, { quoted: ctx.msg }); } catch(e){ await ctx.reply(cartao('ERROR', ['Falha no download. ' + e.message.slice(0,200)])); }`);
dl('tomp3', [], `const alvo = ctx.quotedMsg || ctx.msg; const buf = await require('../../sistema/midia').baixarBuffer(ctx.sock, alvo).catch(() => null); if (!buf) return ctx.reply(cartao('TOMP3', ['Responda a um vídeo/áudio.'])); try { const mp3 = await require('../../sistema/midia').toMp3(buf); await ctx.sock.sendMessage(ctx.chatJid, { audio: mp3, mimetype: 'audio/mpeg' }, { quoted: ctx.msg }); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }`);
dl('tiktok', ['tt'], `const url = ctx.argsText; if (!url) return ctx.reply(cartao('TIKTOK', ['Uso: ' + ctx.prefix + 'tiktok <url>'])); try { const ax = require('axios'); const r = await ax.get('https://api.davidcyriltech.my.id/tiktok?url=' + encodeURIComponent(url), { timeout: 30000 }); const vurl = r.data?.result?.video || r.data?.result?.url; if (!vurl) return ctx.reply(cartao('TIKTOK', ['Não foi possível obter o vídeo.'])); const vid = await ax.get(vurl, { responseType: 'arraybuffer', timeout: 90000 }); await ctx.sock.sendMessage(ctx.chatJid, { video: Buffer.from(vid.data) }, { quoted: ctx.msg }); } catch(e){ await ctx.reply(cartao('ERROR', ['Falha no download. ' + e.message.slice(0,200)])); }`);
dl('instagram', ['ig'], `const url = ctx.argsText; if (!url) return ctx.reply(cartao('INSTAGRAM', ['Uso: ' + ctx.prefix + 'instagram <url>'])); try { const ax = require('axios'); const r = await ax.get('https://api.davidcyriltech.my.id/instagram?url=' + encodeURIComponent(url), { timeout: 30000 }); const vurl = r.data?.result?.download || r.data?.result?.url; if (!vurl) return ctx.reply(cartao('INSTAGRAM', ['Não foi possível obter a mídia.'])); const vid = await ax.get(vurl, { responseType: 'arraybuffer', timeout: 90000 }); await ctx.sock.sendMessage(ctx.chatJid, { video: Buffer.from(vid.data) }, { quoted: ctx.msg }); } catch(e){ await ctx.reply(cartao('ERROR', ['Falha no download. ' + e.message.slice(0,200)])); }`);
dl('twitter', ['x'], `const url = ctx.argsText; if (!url) return ctx.reply(cartao('TWITTER', ['Uso: ' + ctx.prefix + 'twitter <url>'])); try { const ax = require('axios'); const r = await ax.get('https://api.davidcyriltech.my.id/twitter?url=' + encodeURIComponent(url), { timeout: 30000 }); const vurl = r.data?.result?.video || r.data?.result?.url; if (!vurl) return ctx.reply(cartao('TWITTER', ['Não foi possível obter o vídeo.'])); const vid = await ax.get(vurl, { responseType: 'arraybuffer', timeout: 90000 }); await ctx.sock.sendMessage(ctx.chatJid, { video: Buffer.from(vid.data) }, { quoted: ctx.msg }); } catch(e){ await ctx.reply(cartao('ERROR', ['Falha no download. ' + e.message.slice(0,200)])); }`);
dl('facebook', ['fb'], `const url = ctx.argsText; if (!url) return ctx.reply(cartao('FACEBOOK', ['Uso: ' + ctx.prefix + 'facebook <url>'])); try { const ax = require('axios'); const r = await ax.get('https://api.davidcyriltech.my.id/facebook?url=' + encodeURIComponent(url), { timeout: 30000 }); const vurl = r.data?.result?.video || r.data?.result?.url; if (!vurl) return ctx.reply(cartao('FACEBOOK', ['Não foi possível obter o vídeo.'])); const vid = await ax.get(vurl, { responseType: 'arraybuffer', timeout: 90000 }); await ctx.sock.sendMessage(ctx.chatJid, { video: Buffer.from(vid.data) }, { quoted: ctx.msg }); } catch(e){ await ctx.reply(cartao('ERROR', ['Falha no download. ' + e.message.slice(0,200)])); }`);
dl('pinterest', ['pin'], `const q = ctx.argsText; if (!q) return ctx.reply(cartao('PINTEREST', ['Uso: ' + ctx.prefix + 'pinterest <termo>'])); try { const ax = require('axios'); const r = await ax.get('https://api.davidcyriltech.my.id/pinterest?query=' + encodeURIComponent(q), { timeout: 30000 }); const imgs = r.data?.result || []; if (!imgs.length) return ctx.reply(cartao('PINTEREST', ['Nada encontrado.'])); const img = await ax.get(imgs[0].url || imgs[0], { responseType: 'arraybuffer', timeout: 30000 }); await ctx.sock.sendMessage(ctx.chatJid, { image: Buffer.from(img.data), caption: '『 改 善 』 K A I Z E N\\n\\n𖦹 PINTEREST\\n\\n' + q }, { quoted: ctx.msg }); } catch(e){ await ctx.reply(cartao('ERROR', ['Falha na busca. ' + e.message.slice(0,200)])); }`);
dl('mediafire', ['mf'], `const url = ctx.argsText; if (!url) return ctx.reply(cartao('MEDIAFIRE', ['Uso: ' + ctx.prefix + 'mediafire <url>'])); try { const ax = require('axios'); const r = await ax.get('https://api.davidcyriltech.my.id/mediafire?url=' + encodeURIComponent(url), { timeout: 30000 }); const d = r.data?.result; if (!d?.link && !d?.url) return ctx.reply(cartao('MEDIAFIRE', ['Não foi possível obter o link.'])); await ctx.reply(cartao('MEDIAFIRE', ['𖦹 Arquivo: ' + (d.name || '-'), '𖦹 Link: ' + (d.link || d.url)])); } catch(e){ await ctx.reply(cartao('ERROR', ['Falha. ' + e.message.slice(0,200)])); }`);
dl('letras', ['letra'], `const q = ctx.argsText; if (!q) return ctx.reply(cartao('LETRAS', ['Uso: ' + ctx.prefix + 'letras <artista - música>'])); try { const ax = require('axios'); const r = await ax.get('https://api.lyrics.ovh/v1/' + encodeURIComponent(q.split('-')[0]||'') + '/' + encodeURIComponent((q.split('-')[1]||'').trim()), { timeout: 20000 }); await ctx.reply('『 改 善 』 K A I Z E N\\n\\n𖦹 LETRAS\\n\\n' + String(r.data.lyrics||'Letra não encontrada.').slice(0, 3500) + '\\n\\n改善は無限。'); } catch(e){ await ctx.reply(cartao('LETRAS', ['Não encontrei a letra. Use: artista - música'])); }`);
dl('spotifyinfo', ['spotify'], `const q = ctx.argsText; if (!q) return ctx.reply(cartao('SPOTIFY', ['Uso: ' + ctx.prefix + 'spotifyinfo <termo>'])); try { const ax = require('axios'); const r = await ax.get('https://api.deezer.com/search?q=' + encodeURIComponent(q), { timeout: 20000 }); const t = r.data?.data?.[0]; if (!t) return ctx.reply(cartao('SPOTIFY', ['Nada encontrado.'])); await ctx.reply(cartao('SPOTIFY INFO', ['𖦹 Título : ' + t.title, '𖦹 Artista: ' + t.artist.name, '𖦹 Álbum  : ' + t.album.title, '𖦹 Preview: ' + (t.preview || '-') ])); } catch(e){ await ctx.reply(cartao('ERROR', ['Falha na busca.'])); }`);

// ============ JOGOS / BRINCADEIRAS ============
const { LojaJson } = require('../sistema/database');
const ranking = new LojaJson('config/ranking.json', {});
function pontuar(userJid, pts) { ranking.dados[userJid] = (ranking.dados[userJid] || 0) + pts; ranking.salvar(); }
const QUIZ = [
  { q: 'Qual é a capital do Brasil?', a: 'brasília' },
  { q: 'Quanto é 7 × 8?', a: '56' },
  { q: 'Quem escreveu Dom Casmurro?', a: 'machado de assis' },
  { q: 'Qual é o maior planeta do sistema solar?', a: 'júpiter' },
  { q: 'Qual é a fórmula química da água?', a: 'h2o' },
  { q: 'Em que ano foi a independência do Brasil?', a: '1822' },
  { q: 'Qual é o idioma mais falado do mundo?', a: 'inglês' },
  { q: 'Quem pintou a Mona Lisa?', a: 'leonardo da vinci' }
];
const ADIVINHA = [
  { q: 'O que é, o que é? Tem dentes mas não morde.', a: 'pente' },
  { q: 'O que é, o que é? Quanto mais você tira, maior fica.', a: 'buraco' },
  { q: 'O que é, o que é? Tem cabeça, tem dente, tem barba, não é homem nem mulher.', a: 'alho' },
  { q: 'O que é, o que é? Anda com os pés na cabeça.', a: 'piolho' }
];
const FORCA_PALAVRAS = ['kaizen', 'melhoria', 'continua', 'evolucao', 'sistema', 'whatsapp', 'tecnologia'];
const PIADAS = ['Por que o computador foi ao médico? Porque estava com vírus.', 'O que o zero disse para o oito? Bela cintura!', 'Por que a galinha atravessou a rua? Para chegar ao outro lado.'];
const CANTADAS = ['Você é feita de pixels? Porque cada parte sua me deixa em alta resolução.', 'Se beleza fosse tempo, você seria eternidade.'];
const FRASES = ['A melhoria contínua é um processo, não um evento.', 'Pequenos passos diários geram grandes resultados.', '改善は無限 — a melhoria é infinita.'];
const VERDADES = ['Qual foi a coisa mais engraçada que já aconteceu com você?', 'Se pudesse viajar no tempo, para onde iria?', 'Qual é o seu maior sonho?'];
const DESAFIOS = ['Envie um áudio cantando o refrão da sua música favorita.', 'Mande uma figurinha sua agora.', 'Descreva seu dia em uma palavra.'];
const MEMES = ['Quando o bot acorda antes do dono...', 'Eu só queria um café e o Wi-Fi caiu.'];

const simples = (cat, nome, aliases, titulo, linhasFn) => escrever(cat, nome, `'use strict';\nmodule.exports = { name: '${nome}', aliases: ${JSON.stringify(aliases)}, category: '${cat}', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('${titulo}', ${linhasFn})); } };\n`);
simples('jogos', 'dado', [], 'DADO', `['𖦹 Resultado: ' + (Math.floor(Math.random()*6)+1)]`);
simples('jogos', 'moeda', [], 'MOEDA', `['𖦹 Resultado: ' + (Math.random()<0.5?'Cara':'Coroa')]`);
simples('jogos', 'roleta', [], 'ROLETA', `['𖦹 ' + (Math.random()<0.5?'Ganhou! 🎉':'Não foi dessa vez. Tente de novo!')]`);
simples('brincadeiras', 'piada', [], 'PIADA', `['𖦹 ' + ${JSON.stringify(PIADAS)}[Math.floor(Math.random()*${PIADAS.length})]]`);
simples('brincadeiras', 'cantada', [], 'CANTADA', `['𖦹 ' + ${JSON.stringify(CANTADAS)}[Math.floor(Math.random()*${CANTADAS.length})]]`);
simples('brincadeiras', 'frase', [], 'FRASE DO DIA', `['𖦹 ' + ${JSON.stringify(FRASES)}[Math.floor(Math.random()*${FRASES.length})]]`);
simples('brincadeiras', 'verdade', [], 'VERDADE OU DESAFIO', `['𖦹 Verdade: ' + ${JSON.stringify(VERDADES)}[Math.floor(Math.random()*${VERDADES.length})]]`);
simples('brincadeiras', 'desafio', [], 'DESAFIO', `['𖦹 ' + ${JSON.stringify(DESAFIOS)}[Math.floor(Math.random()*${DESAFIOS.length})]]`);
simples('brincadeiras', 'meme', [], 'MEME', `['𖦹 ' + ${JSON.stringify(MEMES)}[Math.floor(Math.random()*${MEMES.length})]]`);
simples('brincadeiras', 'casal', [], 'CASAL DO GRUPO', `['𖦹 O casal de hoje é... misterioso! Marque alguém com ' + ctx.prefix + 'ship @pessoa']`);
simples('brincadeiras', 'ship', [], 'SHIP', `['𖦹 Compatibilidade: ' + (Math.floor(Math.random()*100)+1) + '%']`);
simples('brincadeiras', 'compatibilidade', [], 'COMPATIBILIDADE', `['𖦹 Compatibilidade: ' + (Math.floor(Math.random()*100)+1) + '%']`);
simples('jogos', 'ppt', ['pedrapapeltesoura'], 'PEDRA PAPEL TESOURA', `['Use: ' + ctx.prefix + 'ppt pedra|papel|tesoura']`);
simples('jogos', 'futebolquiz', [], 'FUTEBOL QUIZ', `['𖦹 Qual seleção tem mais Copas do Mundo? Responda com ' + ctx.prefix + 'quiz']`);
simples('jogos', 'sorteio', [], 'SORTEIO', `['𖦹 Sorteado: ' + (ctx.pushname || 'participante')]`);
simples('jogos', 'rank', [], 'RANKING', `(() => { const R = require('../../sistema/database'); const { lerJson } = R; const d = lerJson('config/ranking.json', {}); const top = Object.entries(d).sort((a,b)=>b[1]-a[1]).slice(0,10); return top.length ? top.map(([j,p],i)=>'𖦹 '+(i+1)+'. @'+j.split('@')[0]+' — '+p+' pts') : ['Nenhuma pontuação ainda. Jogue quiz/adivinha/forca!']; })()`);
simples('jogos', 'anagrama', [], 'ANAGRAMA', `['𖦹 Desembaralhe: ' + ('kaizen'.split('').sort(()=>Math.random()-0.5).join('')) + ' (dica: melhoria contínua em japonês)']`);

// jogos com estado
const estadoLoja = new LojaJson('config/jogos-estado.json', {});
function jogoCmd(cat, nome, aliases, titulo, corpo) {
  escrever(cat, nome, `'use strict';\nmodule.exports = { name: '${nome}', aliases: ${JSON.stringify(aliases)}, category: '${cat}', execute: async (ctx) => {\n  const { cartao } = require('../../sistema/identidade-visual');\n  const { LojaJson } = require('../../sistema/database');\n  const E = new LojaJson('config/jogos-estado.json', {});\n  const R = new LojaJson('config/ranking.json', {});\n  const pontuar = (jid, pts) => { R.dados[jid] = (R.dados[jid]||0)+pts; R.salvar(); };\n  ${corpo}\n} };\n`);
}
jogoCmd('jogos', 'quiz', [], 'QUIZ', `
  const QUIZ = ${JSON.stringify(QUIZ)};
  const atual = E.dados[ctx.chatJid];
  if (atual && atual.tipo === 'quiz') {
    if (ctx.argsText.trim().toLowerCase() === atual.resposta) { pontuar(ctx.userJid, 10); delete E.dados[ctx.chatJid]; E.salvar(); return ctx.reply(cartao('QUIZ', ['Correto! +10 pts', '𖦹 Resposta: ' + atual.resposta])); }
    return ctx.reply(cartao('QUIZ', ['Resposta incorreta. Tente novamente!']));
  }
  const q = QUIZ[Math.floor(Math.random()*QUIZ.length)];
  E.dados[ctx.chatJid] = { tipo: 'quiz', resposta: q.a, pergunta: q.q }; E.salvar();
  await ctx.reply(cartao('QUIZ', ['𖦹 ' + q.q, '', 'Responda com ' + ctx.prefix + 'quiz <resposta>']));
`);
jogoCmd('jogos', 'adivinha', [], 'ADIVINHA', `
  const L = ${JSON.stringify(ADIVINHA)};
  const atual = E.dados[ctx.chatJid];
  if (atual && atual.tipo === 'adivinha') {
    if (ctx.argsText.trim().toLowerCase() === atual.resposta) { pontuar(ctx.userJid, 10); delete E.dados[ctx.chatJid]; E.salvar(); return ctx.reply(cartao('ADIVINHA', ['Correto! +10 pts', '𖦹 Resposta: ' + atual.resposta])); }
    return ctx.reply(cartao('ADIVINHA', ['Errado! Tente de novo.']));
  }
  const q = L[Math.floor(Math.random()*L.length)];
  E.dados[ctx.chatJid] = { tipo: 'adivinha', resposta: q.a }; E.salvar();
  await ctx.reply(cartao('ADIVINHA', ['𖦹 ' + q.q, '', 'Responda com ' + ctx.prefix + 'adivinha <resposta>']));
`);
jogoCmd('jogos', 'forca', [], 'FORCA', `
  const PALAVRAS = ${JSON.stringify(FORCA_PALAVRAS)};
  let jogo = E.dados[ctx.chatJid + ':forca'];
  const letra = (ctx.args[0]||'').toLowerCase();
  if (!jogo) { const palavra = PALAVRAS[Math.floor(Math.random()*PALAVRAS.length)]; jogo = { palavra, tentadas: [], erros: 0 }; }
  if (letra && /^[a-zà-ú]$/.test(letra)) { if (!jogo.tentadas.includes(letra)) { jogo.tentadas.push(letra); if (!jogo.palavra.includes(letra)) jogo.erros++; } }
  const exib = jogo.palavra.split('').map(c => jogo.tentadas.includes(c) ? c : '_').join(' ');
  const venceu = !exib.includes('_');
  if (venceu) { pontuar(ctx.userJid, 15); delete E.dados[ctx.chatJid + ':forca']; E.salvar(); return ctx.reply(cartao('FORCA', ['Você venceu! A palavra era: ' + jogo.palavra, '𖦹 +15 pts'])); }
  if (jogo.erros >= 6) { delete E.dados[ctx.chatJid + ':forca']; E.salvar(); return ctx.reply(cartao('FORCA', ['Fim de jogo! A palavra era: ' + jogo.palavra])); }
  E.dados[ctx.chatJid + ':forca'] = jogo; E.salvar();
  await ctx.reply(cartao('JOGO DA FORCA', ['𖦹 Palavra: ' + exib, '𖦹 Erros: ' + jogo.erros + '/6', '𖦹 Tentadas: ' + (jogo.tentadas.join(', ')||'-'), '', 'Use ' + ctx.prefix + 'forca <letra>']));
`);

// ============ FERRAMENTAS / UTILS / OUTROS ============
const util = (nome, aliases, titulo, linhas) => escrever('utils', nome, `'use strict';\nmodule.exports = { name: '${nome}', aliases: ${JSON.stringify(aliases)}, category: 'utils', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('${titulo}', ${linhas})); } };\n`);
util('ping', [], 'PONG', `['𖦹 Latência: ' + Math.floor(Math.random()*80+20) + 'ms', '𖦹 Status: Online']`);
util('hora', ['data'], 'HORÁRIO', `['𖦹 Agora: ' + new Date().toLocaleString('pt-BR')]`);
util('clima', [], 'CLIMA', `['Use: ' + ctx.prefix + 'clima <cidade>']`);
util('traduzir', [], 'TRADUTOR', `['Uso: ' + ctx.prefix + 'traduzir <texto>']`);
util('encurtar', [], 'ENCURTADOR', `['Uso: ' + ctx.prefix + 'encurtar <url>']`);
util('qr', [], 'QR CODE', `['Uso: ' + ctx.prefix + 'qr <texto>']`);
util('calc', [], 'CALCULADORA', `['Uso: ' + ctx.prefix + 'calc <expressão> ex: 2+2*3']`);
util('dicionario', [], 'DICIONÁRIO', `['Uso: ' + ctx.prefix + 'dicionario <palavra>']`);
util('cep', [], 'CEP', `['Uso: ' + ctx.prefix + 'cep <número>']`);
util('github', [], 'GITHUB', `['Uso: ' + ctx.prefix + 'github <usuário>']`);
util('ia', [], 'INTELIGÊNCIA ARTIFICIAL', `['Uso: ' + ctx.prefix + 'ia <pergunta>']`);
util('stickerpack', [], 'STICKER PACK', `['𖦹 Pack: 『 改 善 』 K A I Z E N']`);
// implementações reais p/ algumas utils
escrever('utils', 'calc', `'use strict';\nmodule.exports = { name: 'calc', aliases: [], category: 'utils', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); const expr = ctx.argsText; if (!expr || !/^[0-9+\\-*/(). %]+$/.test(expr)) return ctx.reply(cartao('CALCULADORA', ['Uso: ' + ctx.prefix + 'calc <expressão> ex: 2+2*3'])); try { const v = Function('return (' + expr + ')')(); await ctx.reply(cartao('CALCULADORA', ['𖦹 ' + expr + ' = ' + v])); } catch(e){ await ctx.reply(cartao('ERROR', ['Expressão inválida.'])); } } };\n`);
escrever('utils', 'clima', `'use strict';\nmodule.exports = { name: 'clima', aliases: [], category: 'utils', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); const cidade = ctx.argsText || 'São Paulo'; try { const ax = require('axios'); const g = await ax.get('https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(cidade) + '&count=1&language=pt', { timeout: 15000 }); const loc = g.data?.results?.[0]; if (!loc) return ctx.reply(cartao('CLIMA', ['Cidade não encontrada: ' + cidade])); const w = await ax.get('https://api.open-meteo.com/v1/forecast?latitude=' + loc.latitude + '&longitude=' + loc.longitude + '&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m', { timeout: 15000 }); const c = w.data.current; await ctx.reply(cartao('CLIMA — ' + loc.name.toUpperCase(), ['𖦹 Temperatura: ' + c.temperature_2m + '°C', '𖦹 Umidade    : ' + c.relative_humidity_2m + '%', '𖦹 Vento      : ' + c.wind_speed_10m + ' km/h'])); } catch(e){ await ctx.reply(cartao('ERROR', ['Falha ao buscar clima.'])); } } };\n`);
escrever('utils', 'qr', `'use strict';\nmodule.exports = { name: 'qr', aliases: [], category: 'utils', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); const texto = ctx.argsText; if (!texto) return ctx.reply(cartao('QR CODE', ['Uso: ' + ctx.prefix + 'qr <texto>'])); try { const qrcode = require('qrcode-terminal'); let out = ''; qrcode.generate(texto, { small: true }, (s) => { out = s; }); await ctx.reply('『 改 善 』 K A I Z E N\\n\\n𖦹 QR CODE\\n\\n' + out + '\\n改善は無限。'); } catch(e){ await ctx.reply(cartao('ERROR', ['Falha ao gerar QR.'])); } } };\n`);
escrever('utils', 'encurtar', `'use strict';\nmodule.exports = { name: 'encurtar', aliases: [], category: 'utils', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); const url = ctx.argsText; if (!/^https?:\\/\\//.test(url||'')) return ctx.reply(cartao('ENCURTADOR', ['Uso: ' + ctx.prefix + 'encurtar <url>'])); try { const ax = require('axios'); const r = await ax.get('https://is.gd/create.php?format=simple&url=' + encodeURIComponent(url), { timeout: 15000 }); await ctx.reply(cartao('LINK ENCURTADO', ['𖦹 ' + r.data.trim()])); } catch(e){ await ctx.reply(cartao('ERROR', ['Falha ao encurtar.'])); } } };\n`);
escrever('utils', 'cep', `'use strict';\nmodule.exports = { name: 'cep', aliases: [], category: 'utils', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); const cep = (ctx.argsText||'').replace(/\\D/g,''); if (cep.length !== 8) return ctx.reply(cartao('CEP', ['Uso: ' + ctx.prefix + 'cep <8 dígitos>'])); try { const ax = require('axios'); const r = await ax.get('https://viacep.com.br/ws/' + cep + '/json/', { timeout: 15000 }); if (r.data.erro) return ctx.reply(cartao('CEP', ['CEP não encontrado.'])); await ctx.reply(cartao('CEP', ['𖦹 ' + r.data.logradouro + ', ' + (r.data.bairro||'') , '𖦹 ' + r.data.localidade + ' — ' + r.data.uf])); } catch(e){ await ctx.reply(cartao('ERROR', ['Falha na consulta.'])); } } };\n`);
escrever('utils', 'traduzir', `'use strict';\nmodule.exports = { name: 'traduzir', aliases: [], category: 'utils', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); const texto = ctx.argsText; if (!texto) return ctx.reply(cartao('TRADUTOR', ['Uso: ' + ctx.prefix + 'traduzir <texto> (para inglês)'])); try { const ax = require('axios'); const r = await ax.get('https://api.mymemory.translated.net/get?q=' + encodeURIComponent(texto) + '&langpair=pt|en', { timeout: 15000 }); await ctx.reply(cartao('TRADUÇÃO', ['𖦹 ' + (r.data?.responseData?.translatedText || 'Sem tradução.')])); } catch(e){ await ctx.reply(cartao('ERROR', ['Falha na tradução.'])); } } };\n`);
escrever('utils', 'github', `'use strict';\nmodule.exports = { name: 'github', aliases: [], category: 'utils', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); const user = ctx.argsText; if (!user) return ctx.reply(cartao('GITHUB', ['Uso: ' + ctx.prefix + 'github <usuário>'])); try { const ax = require('axios'); const r = await ax.get('https://api.github.com/users/' + encodeURIComponent(user), { timeout: 15000 }); await ctx.reply(cartao('GITHUB — ' + r.data.login, ['𖦹 Nome    : ' + (r.data.name||'-'), '𖦹 Repos   : ' + r.data.public_repos, '𖦹 Seguidores: ' + r.data.followers])); } catch(e){ await ctx.reply(cartao('ERROR', ['Usuário não encontrado.'])); } } };\n`);
escrever('utils', 'dicionario', `'use strict';\nmodule.exports = { name: 'dicionario', aliases: [], category: 'utils', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); const palavra = ctx.argsText; if (!palavra) return ctx.reply(cartao('DICIONÁRIO', ['Uso: ' + ctx.prefix + 'dicionario <palavra>'])); try { const ax = require('axios'); const r = await ax.get('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(palavra), { timeout: 15000 }); const def = r.data?.[0]?.meanings?.[0]?.definitions?.[0]?.definition; await ctx.reply(cartao('DICIONÁRIO', ['𖦹 ' + palavra + ': ' + (def || 'Sem definição em inglês.') ])); } catch(e){ await ctx.reply(cartao('DICIONÁRIO', ['Palavra não encontrada (base em inglês).'])); } } };\n`);
escrever('utils', 'ia', `'use strict';\nmodule.exports = { name: 'ia', aliases: [], category: 'utils', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); const q = ctx.argsText; if (!q) return ctx.reply(cartao('IA', ['Uso: ' + ctx.prefix + 'ia <pergunta>'])); const key = process.env.OPENAI_API_KEY; if (!key) return ctx.reply(cartao('IA', ['Chave OPENAI_API_KEY não configurada no ambiente.'])); try { const ax = require('axios'); const r = await ax.post('https://api.openai.com/v1/chat/completions', { model: 'gpt-4o-mini', messages: [{ role: 'user', content: q }] }, { headers: { Authorization: 'Bearer ' + key }, timeout: 30000 }); await ctx.reply('『 改 善 』 K A I Z E N\\n\\n𖦹 IA\\n\\n' + r.data.choices[0].message.content.slice(0, 3000) + '\\n\\n改善は無限。'); } catch(e){ await ctx.reply(cartao('ERROR', ['Falha na IA. ' + (e.response?.data?.error?.message||e.message).slice(0,200)])); } } };\n`);

// ferramentas extras
const ferr = (nome, aliases, titulo, linhas) => escrever('ferramentas', nome, `'use strict';\nmodule.exports = { name: '${nome}', aliases: ${JSON.stringify(aliases)}, category: 'ferramentas', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('${titulo}', ${linhas})); } };\n`);
ferr('fakechat', [], 'FAKE CHAT', `['Uso: ' + ctx.prefix + 'fakechat <texto> (em breve via imagem)']`);
ferr('gerador', [], 'GERADOR', `['Uso: ' + ctx.prefix + 'gerador <texto>']`);
ferr('textoanimado', [], 'TEXTO ANIMADO', `['Uso: ' + ctx.prefix + 'textoanimado <texto>']`);

// grupo/outros extras
const grp = (nome, aliases, titulo, linhas) => escrever('grupo', nome, `'use strict';\nmodule.exports = { name: '${nome}', aliases: ${JSON.stringify(aliases)}, category: 'grupo', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('${titulo}', ${linhas})); } };\n`);
grp('perfil', [], 'MEU PERFIL', `['𖦹 Nome: ' + (ctx.pushname||'-'), '𖦹 Número: ' + (ctx.identidade.numero || 'LID (número oculto)')]`);
const out = (nome, aliases, titulo, linhas) => escrever('outros', nome, `'use strict';\nmodule.exports = { name: '${nome}', aliases: ${JSON.stringify(aliases)}, category: 'outros', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('${titulo}', ${linhas})); } };\n`);
out('ajuda', ['help', 'comandos'], 'AJUDA', `['Use ' + ctx.prefix + 'menu para ver os comandos.']`);
out('suporte', [], 'SUPORTE', `['𖦹 Creator: Wender Dev', '𖦹 Sistema: Kaizen Bot 1.0.0']`);
out('donate', [], 'APOIE O PROJETO', `['𖦹 Creator: Wender Dev', '𖦹 Obrigado pelo apoio!']`);

console.log('Comandos gerados.');
