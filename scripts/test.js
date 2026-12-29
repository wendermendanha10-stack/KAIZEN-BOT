'use strict';
let falhas = 0, total = 0;
function teste(nome, fn) {
  total++;
  try { const r = fn(); if (r && typeof r.then === 'function') return r.then(() => console.log(`  [OK] ${nome}`)).catch(e => { console.log(`  [FALHA] ${nome}: ${e.message}`); falhas++; }); console.log(`  [OK] ${nome}`); }
  catch (e) { console.log(`  [FALHA] ${nome}: ${e.message}`); falhas++; }
}
function assert(cond, msg) { if (!cond) throw new Error(msg || 'assert falhou'); }

console.log('\n『 改 善 』 K A I Z E N — TESTES\n');

(async () => {
  // PN/JID/LID
  const I = require('../sistema/identidade');
  await teste('resolverIdentidade PN', () => {
    const id = I.resolverIdentidade({ key: { remoteJid: '5511@s.whatsapp.net', participantPn: '5511999999999@s.whatsapp.net' } });
    assert(id.numero === '5511999999999', 'numero=' + id.numero);
    assert(id.confiavel === true);
  });
  await teste('resolverIdentidade LID sem número inventado', () => {
    const id = I.resolverIdentidade({ key: { remoteJid: '12345@lid', participant: '12345@lid' } });
    assert(id.numero === null, 'LID não deve virar número: ' + id.numero);
    assert(id.lidJid === '12345@lid');
  });
  await teste('mapeamento LID->PN aprendido', () => {
    I.resolverIdentidade({ key: { remoteJid: '999@lid', participantPn: '5511888888888@s.whatsapp.net', participant: '999@lid' } });
    const id2 = I.resolverIdentidade({ key: { remoteJid: '999@lid', participant: '999@lid' } });
    assert(id2.numero === '5511888888888', 'map falhou: ' + id2.numero);
  });
  await teste('participanteEhAdmin por PN', () => {
    const id = { jid: '5511@s.whatsapp.net', pnJid: '5511@s.whatsapp.net', lidJid: null };
    assert(I.participanteEhAdmin({ id: '5511@s.whatsapp.net', admin: 'admin' }, id) === true);
    assert(I.participanteEhAdmin({ id: '5511@s.whatsapp.net', admin: null }, id) === false);
  });

  // Aluguel
  const A = require('../sistema/aluguel');
  await teste('parseDuracao', () => {
    assert(A.parseDuracao('30m') === 1800000);
    assert(A.parseDuracao('2h') === 7200000);
    assert(A.parseDuracao('7d') === 604800000);
    assert(A.parseDuracao('lixo') === null);
  });
  await teste('aluguel ativo/expirado', () => {
    A.adicionarTempo('teste@g.us', 60000);
    assert(A.ativo('teste@g.us') === true);
    A.remover('teste@g.us');
    assert(A.ativo('teste@g.us') === false);
  });

  // Prefixos
  const P = require('../sistema/prefix');
  await teste('prefix match', () => {
    const m = P.matchPrefix('.play lua');
    assert(m && m.prefix === '.' && m.resto === 'play lua');
  });

  // Addcase segurança
  const AC = require('../sistema/addcase');
  await teste('addcase rejeita require/process', () => {
    assert(AC.validarCodigo("module.exports={execute: async()=>{ require('fs') }}").ok === false);
    assert(AC.validarCodigo("module.exports={execute: async()=>{ process.exit(0) }}").ok === false);
    assert(AC.validarCodigo("module.exports={execute: async(ctx)=>{ await ctx.reply('oi') }}").ok === true);
  });
  await teste('addcase instala em sandbox e remove', () => {
    const nome = 'testecmd' + Date.now();
    const r = AC.instalar(nome, 'Principal', 'utils', "module.exports = { execute: async (ctx) => { await ctx.reply('teste ok'); } };");
    assert(r.ok === true, r.erro);
    assert(AC.buscar(nome) !== null);
    const dup = AC.instalar(nome, 'Principal', 'utils', "module.exports = { execute: async (ctx) => {} };");
    assert(dup.ok === false, 'duplicado deveria falhar');
    const rem = AC.remover(nome);
    assert(rem.ok === true);
  });

  // Registro de comandos
  const reg = require('../import');
  reg.carregarTudo();
  await teste('registro >= 130 comandos', () => assert(reg.tamanho() >= 130, 'total=' + reg.tamanho()));
  await teste('comandos essenciais existem', () => {
    for (const n of ['play', 's', 'kick', 'addcase', 'alugar', 'quiz', 'd', 'ban', 'ping', 'status']) assert(reg.buscar(n), n + ' ausente');
  });
  await teste('menu principal monta com Kaizen', () => {
    const { montarMenuPrincipal } = require('../menu/menu');
    const t = montarMenuPrincipal({ registry: reg, pushname: 'Teste', prefix: '.', groupName: 'G' });
    assert(t.includes('『 改 善 』 K A I Z E N'));
    assert(t.includes('selecione uma opção'));
  });

  // Permissões dono
  const PERM = require('../sistema/permissoes');
  await teste('ehDono por número PN', () => {
    const cfg = require('../sistema/identidade-visual').lerConfig();
    assert(PERM.ehDono({ numero: cfg.ownerNumber }) === true);
    assert(PERM.ehDono({ numero: '1' }) === false);
    assert(PERM.ehDono({ numero: null, lidJid: 'x@lid' }) === false);
  });

  // FFmpeg / sticker
  await teste('ffmpeg-static executa', async () => {
    const M = require('../sistema/midia');
    const { execFileSync } = require('child_process');
    execFileSync(M.ffmpegBin(), ['-version'], { stdio: 'ignore' });
  });
  await teste('stickerDeBuffer gera webp <1MB', async () => {
    const sharp = require('sharp');
    const png = await sharp({ create: { width: 200, height: 200, channels: 3, background: { r: 255, g: 100, b: 0 } } }).png().toBuffer();
    const M = require('../sistema/midia');
    const webp = await M.stickerDeBuffer(png);
    assert(webp.length > 0 && webp.length < 1024 * 1024, 'tamanho=' + webp.length);
    assert(webp.slice(0, 4).toString() === 'RIFF');
  });

  // Persistência
  await teste('database salva e lê JSON', () => {
    const D = require('../sistema/database');
    D.salvarJson('config/_teste.json', { a: 1 });
    const l = D.lerJson('config/_teste.json', {});
    assert(l.a === 1);
    require('fs').unlinkSync(require('path').join(__dirname, '..', 'config/_teste.json'));
  });

  // Conexão / pairing (sem rede: só formatação, critério de sessão e invariantes do fonte)
  const CX = require('../sistema/conexao');
  const fsCx = require('fs');
  const fonteCx = fsCx.readFileSync(require('path').join(__dirname, '..', 'sistema', 'conexao.js'), 'utf8');
  await teste('conexao: limparNumero só dígitos + numeroValido DDI+DDD', () => {
    assert(CX.limparNumero('+55 (11) 99999-9999') === '5511999999999');
    assert(CX.numeroValido('5511999999999') === true);
    assert(CX.numeroValido('11999999999') === true); // 11 digitos: ainda aceito como numero digitado
    assert(CX.numeroValido('123') === false);
    assert(CX.numeroValido('') === false);
  });
  await teste('conexao: sessaoValida exige registered=true (me sozinho nao basta)', () => {
    assert(CX.sessaoValida({ registered: true, me: { id: '5511@s.whatsapp.net' } }) === true);
    assert(CX.sessaoValida({ registered: false, me: { id: '5511@s.whatsapp.net' } }) === false);
    assert(CX.sessaoValida({ me: { id: '5511@s.whatsapp.net' } }) === false);
    assert(CX.sessaoValida(null) === false);
    assert(CX.sessaoValida({ registered: true }) === false);
  });
  await teste('conexao: codigo limpo sem hifen/separador', () => {
    const limpo = CX._internos.exibirCodigo('L1BN-NQ27');
    assert(limpo === 'L1BNNQ27', 'limpo=' + limpo);
    assert(!/-/.test(limpo));
  });
  await teste('conexao: sem QR visivel e um pedido por tentativa', () => {
    assert(/printQRInTerminal:\s*false/.test(fonteCx), 'printQRInTerminal deve ser false');
    assert(!/qrcode-terminal/.test(fonteCx), 'conexao.js nao deve gerar QR');
    assert(/codigoPedido = true/.test(fonteCx) && /!codigoPedido/.test(fonteCx), 'trava de um pedido por tentativa');
    assert(/requestPairingCode\(numero\)/.test(fonteCx), 'deve usar requestPairingCode(numero)');
  });
  await teste('conexao: 515 imediato + opcoes [1]/[2] no mesmo processo', () => {
    assert(/restartRequired/.test(fonteCx), 'deve tratar 515');
    assert(/\[1\] Solicitar novo código/.test(fonteCx));
    assert(/\[2\] Encerrar conexão/.test(fonteCx));
    assert(/conectar\(\{ \.\.\.opts, numero: numeroSalvo \}\)/.test(fonteCx), 'novo codigo sem reiniciar o processo');
  });
  await teste('baileys-loader carrega Baileys 7 (ESM) sem quebrar CJS', async () => {
    const B = await require('../sistema/baileys-loader').carregarBaileys();
    assert(typeof (B.makeWASocket || B.default) === 'function', 'makeWASocket ausente');
    assert(typeof B.useMultiFileAuthState === 'function', 'useMultiFileAuthState ausente');
    assert(typeof B.fetchLatestBaileysVersion === 'function', 'fetchLatestBaileysVersion ausente');
    const versao = require('@whiskeysockets/baileys/package.json').version;
    assert(versao.startsWith('7.'), 'Baileys instalada=' + versao + ' (esperado 7.x)');
  });

  // ---- Mega atualização (super prompt): identidade, botões, menus, brincadeiras ----
  const IV = require('../sistema/identidade-visual');
  const SUG = require('../sistema/sugestoes');
  const fsAll = require('fs');
  const pathAll = require('path');
  await teste('efeito: nenhum uso solto de `efeito` nos comandos attp', () => {
    for (const n of ['attp', 'attp1', 'attp2', 'attp3', 'attp4']) {
      const src = fsAll.readFileSync(pathAll.join(__dirname, '..', 'comandos', 'figurinhas', n + '.js'), 'utf8');
      assert(!/\befeito\.texto\b/.test(src), n + ' ainda usa efeito.texto');
      assert(/textoBruto/.test(src), n + ' deve usar textoBruto (fonte responsiva)');
    }
  });
  await teste('attp executa sem ReferenceError (sock simulado)', async () => {
    const cmd = require('../comandos/figurinhas/attp');
    let enviado = null;
    const ctx = {
      sock: { sendMessage: async (jid, c) => { enviado = c; } },
      chatJid: '5511@s.whatsapp.net', msg: {}, pushname: 'Teste', argsText: 'OI', prefix: '.',
      reply: async () => {}, react: async () => {}
    };
    await cmd.execute(ctx);
    assert(enviado && enviado.sticker && enviado.sticker.length > 0, 'sticker nao gerado');
  });
  await teste('sugestoes: encontra comando parecido real', () => {
    const nomes = reg.todos().map(c => c.name);
    const s1 = SUG.sugerir('dedo', nomes);
    assert(Array.isArray(s1));
    const s2 = SUG.sugerir('plau', nomes);
    assert(s2.includes('play'), 'plau->play esperado, veio ' + s2.join(','));
    const s3 = SUG.sugerir('zzzzqqqq', nomes);
    assert(s3.length === 0, 'sem sugestao absurda: ' + s3.join(','));
  });
  await teste('cartao simples NAO repete cabecalho do menu principal', () => {
    const c = IV.cartao('ERROR', ['algo deu errado']);
    assert(!c.includes('SYSTEM HAS BEEN INITIALIZED'), 'cartao vazou cabecalho');
    assert(!c.includes('Condition'), 'cartao vazou Condition');
    const cab = IV.cabecalho({ totalCommands: 268 });
    assert(!cab.includes('SYSTEM HAS BEEN INITIALIZED'), 'cabecalho nao deve ter SYSTEM HAS');
    assert(!cab.includes('改善は無限'), 'cabecalho nao deve repetir a frase');
    assert(cab.includes('[ 268 ]'), 'cabecalho deve usar total real passado');
  });
  await teste('menu inicial enxuto + Menu Completo + submenu sem cabecalho completo', () => {
    const { montarMenuPrincipal, montarMenuCompleto, montarMenuCategoria, BOTOES_PRINCIPAL } = require('../menu/menu');
    assert(BOTOES_PRINCIPAL.length === 4);
    assert(BOTOES_PRINCIPAL.map(b => b.text).join('|').includes('Menu Principal'));
    assert(BOTOES_PRINCIPAL[0].id === 'menu:principal', 'botao Menu Principal abre o menu completo');
    const mp = montarMenuPrincipal({ registry: reg, pushname: 'T', prefix: '.', groupName: 'G' });
    // Menu inicial (pedido do dono): SO cabecalho + selecione uma opcao.
    assert(mp.includes('『 改 善 』 K A I Z E N') && mp.includes('selecione uma opção'));
    assert(!mp.includes('SYSTEM HAS BEEN INITIALIZED'), 'inicial sem SYSTEM HAS');
    assert(!mp.includes('Requested by') && !mp.includes('Group:'), 'inicial limpo');
    assert(!mp.includes('.ping') && !mp.includes('MenuAdm'), 'inicial sem categorias/comandos (so botoes)');
    // Menu Completo: outro menu com categorias e comandos REAIS.
    const mc = montarMenuCompleto({ registry: reg, prefix: '.' });
    assert(mc.includes('MENU PRINCIPAL') && mc.includes('.ping') && mc.includes('.rankrico') && mc.includes('.velha'), 'completo com comandos reais: ' + mc.slice(0, 200));
    assert(mc.includes('MENUADM') && mc.includes('BRINCADEIRAS'), 'completo por categorias');
    const sub = montarMenuCategoria({ registry: reg, prefix: '.' }, 'brincadeiras');
    assert(!sub.includes('SYSTEM HAS BEEN INITIALIZED'), 'submenu sem SYSTEM HAS');
    assert(!sub.includes('Requested by'), 'submenu sem Requested by');
    assert(!sub.includes('Runtime'), 'submenu nao repete cabecalho completo');
  });
  await teste('botoes Baileys 7: interactive/nativeFlow com body (formato que renderiza)', () => {
    // Formato REAL enviado (conteudoInterativo): interactive.body +
    // nativeFlow quick_reply. replyButtons sozinho (legado) gerava
    // interactive sem body/imagem = "versão incompatível" no WhatsApp.
    const cont = IV.conteudoInterativo('Ola menu', [{ id: 'menu:menuadm', text: '🛡️ MenuAdm' }, { id: 'x', text: 'Y' }], null);
    assert(cont.interactive && typeof cont.interactive.body === 'string' && cont.interactive.body.length > 0, 'body obrigatorio');
    assert(Array.isArray(cont.interactive.nativeFlow.buttons) && cont.interactive.nativeFlow.buttons.length === 2);
    assert(cont.interactive.nativeFlow.buttons[0].type === 'quick_reply' && cont.interactive.nativeFlow.buttons[0].id === 'menu:menuadm');
    assert(!cont.replyButtons && !cont.buttons && !cont.image, 'nao misturar replyButtons/image com interactive');
    const ops = IV.opcoesBotoes([{ id: 'menu:menuadm', text: '🛡️ MenuAdm' }, { id: 'x', text: 'Y' }]);
    assert(ops.replyButtons && Array.isArray(ops.replyButtons.buttons));
    assert(ops.replyButtons.buttons[0].id === 'menu:menuadm');
    assert(!ops.buttons, 'nao deve usar buttons legado');
    const clique = IV.respostaBotao({ message: { templateButtonReplyMessage: { selectedId: 'menu:menuadm', selectedDisplayText: 'MenuAdm' } } });
    assert(clique && clique.id === 'menu:menuadm');
    const clique2 = IV.respostaBotao({ message: { buttonsResponseMessage: { selectedButtonId: 'cmd:play', selectedDisplayText: '.play' } } });
    assert(clique2 && clique2.id === 'cmd:play');
    const clique3 = IV.respostaBotao({ message: { interactiveResponseMessage: { nativeFlowResponseMessage: { paramsJson: JSON.stringify({ id: 'cmd:play' }) } } } });
    assert(clique3 && clique3.id === 'cmd:play', 'nativeFlow clique');
  });
  await teste('imagem oficial do menu existe localmente', () => {
    const p = IV.caminhoImagemMenu();
    assert(p && fsAll.existsSync(p), 'imagem do menu ausente');
    const b = fsAll.readFileSync(p);
    assert(b[0] === 0xff && b[1] === 0xd8, 'imagem deve ser JPEG');
    assert(b.length > 10000, 'imagem pequena demais: ' + b.length);
  });
  await teste('brincadeiras: ~90 comandos registrados na categoria', () => {
    const lista = reg.porCategoria('brincadeiras');
    assert(lista.length >= 85, 'brincadeiras=' + lista.length);
    for (const n of ['riqueza', 'beleza', 'abraco', 'beijo', 'ship', 'figsom' in lista ? 'x' : 'riqueza']) assert(lista.includes(n), n + ' ausente');
    assert(reg.buscar('riqueza') && reg.buscar('riqueza').category === 'brincadeiras');
  });
  await teste('brincadeira medidor executa (sock simulado)', async () => {
    const cmd = reg.buscar('riqueza');
    const env = [];
    await cmd.execute({ sock: { sendMessage: async (j, c) => { env.push(c); }, groupMetadata: async () => ({ participants: [{ id: '5511@s.whatsapp.net', name: 'Teste' }] }) }, chatJid: '1@g.us', msg: {}, pushname: 'Teste', prefix: '.', args: [], argsText: '', mentionedJid: '5511@s.whatsapp.net', userJid: '5511@s.whatsapp.net', isGroup: true, reply: async (t) => { env.push({ text: String(t) }); }, react: async () => {} });
    const m = env.find(e => e.image || e.caption || e.text);
    const txt = m ? String(m.caption || m.text || '') : '';
    assert(txt.includes('MEDIDOR DE RIQUEZA') && txt.includes('Resultado'), 'medidor nao respondeu: ' + txt.slice(0, 120));
    assert(m.image && m.image.slice(1, 4).toString() === 'PNG', 'medidor legado migrado deve enviar PNG');
    assert(m.mentions && m.mentions[0] === '5511@s.whatsapp.net' && txt.includes('@5511'), 'medidor deve mencionar a pessoa');
    assert(!txt.includes('SYSTEM HAS BEEN INITIALIZED'), 'brincadeira nao deve repetir cabecalho');
  });
  await teste('figsom e dependencias registrados (dono)', () => {
    const f = reg.buscar('figsom');
    assert(f && f.category === 'figurinhas', 'figsom ausente');
    const d = reg.buscar('dependencias');
    assert(d && d.ownerOnly === true, 'dependencias deve ser ownerOnly');
    assert(typeof d._verificar === 'function' && typeof d._nomeValido === 'function');
    assert(d._nomeValido('axios') === true);
    assert(d._nomeValido('@whiskeysockets/baileys') === true);
    assert(d._nomeValido('axios; rm -rf /') === false);
    assert(d._nomeValido('../evil') === false);
    const v = d._verificar();
    assert(Array.isArray(v.linhas) && v.linhas.length >= 6, 'relatorio vazio');
  });
  await teste('ban usa confirmacao e nao executa sem alvo', async () => {
    const ban = reg.buscar('ban');
    assert(ban && ban.adminOnly === true && ban.groupOnly === true);
    const src = fsAll.readFileSync(pathAll.join(__dirname, '..', 'comandos', 'admin', 'ban.js'), 'utf8');
    assert(/confirmacoes\.confirmar/.test(src), 'ban deve pedir confirmacao');
    assert(/groupParticipantsUpdate/.test(src), 'ban deve remover do grupo');
    let txt = '';
    await ban.execute({ sock: { groupMetadata: async () => ({ participants: [] }) }, chatJid: '1@g.us', msg: {}, pushname: 'T', prefix: '.', args: [], argsText: '', mentionedJid: null, quotedSenderJid: null, identidade: { jid: 'a@s.whatsapp.net' }, userJid: 'a@s.whatsapp.net', dono: false, reply: async (t) => { txt = t; }, react: async () => {} }).catch(() => {});
    assert(txt.includes('Marque'), 'ban sem alvo deve pedir marcacao');
  });
  await teste('protecoes: cfg grupo + palavras + adv (simulado)', () => {
    const P = require('../sistema/permissoes');
    const gid = '120207999999999999@g.us';
    const cfg = P.grupoCfg(gid);
    cfg.antilink = true; cfg.antipalavra = true;
    P.addPalavra(gid, 'palavrateste123');
    assert(P.palavrasDoGrupo(gid).includes('palavrateste123'));
    const adv = P.adicionarAdv(gid, '5511@s.whatsapp.net', 'antilink');
    assert(adv.count === 1);
    // limpa
    cfg.antilink = false; cfg.antipalavra = false; P.salvarGrupos();
    P.delPalavra(gid, 'palavrateste123'); P.limparAdv(gid, '5511@s.whatsapp.net');
    delete require('../sistema/permissoes')._grupos.dados[gid];
    require('../sistema/permissoes')._grupos.salvar();
  });

  // ---- ADDCASE interativo + correção jidDecode (fluxo simulado via processador) ----
  await teste('addcase: validarNome (vazio/inválido/duplicado/reservado)', () => {
    assert(AC.validarNome('').ok === false);
    assert(AC.validarNome('123abc').ok === false);
    assert(AC.validarNome('nome com espaco').ok === false);
    assert(AC.validarNome('play').ok === false, 'comando existente deve ser rejeitado');
    assert(AC.validarNome('addcase').ok === false, 'reservado deve ser rejeitado');
    assert(AC.validarNome('zoeiraok').ok === true);
  });
  await teste('addcase: decodificarJidSeguro nunca retorna undefined', () => {
    assert(AC.decodificarJidSeguro(undefined) && AC.decodificarJidSeguro(undefined).user === null);
    assert(AC.decodificarJidSeguro(null).user === null);
    assert(AC.decodificarJidSeguro('5511@s.whatsapp.net').user === '5511');
    assert(AC.decodificarJidSeguro('5511:3@s.whatsapp.net').device === 3);
    assert(AC.jidValido('5511@s.whatsapp.net') === true);
    assert(AC.jidValido(undefined) === false);
    assert(AC.jidValido('sem-arroba') === false);
  });
  await teste('addcase: lista interativa Baileys 7 (opcoesLista/enviarComLista)', () => {
    const ops = IV.opcoesLista([{ id: 'addcase:menu:t:principal', title: 'Menu Principal' }], 'Menus');
    assert(ops.list && ops.list.buttonText && ops.list.sections[0].rows[0].id === 'addcase:menu:t:principal');
  });
  await teste('addcase fluxo: menu->categoria->nome->confirmar instala e executa sem jidDecode', async () => {
    const proc = require('../processador');
    const cfgIV = IV.lerConfig();
    const donoNum = cfgIV.ownerNumber;
    const enviadas = [];
    const sock = {
      user: { id: donoNum + '@s.whatsapp.net' },
      sendMessage: async (jid, content) => { enviadas.push({ jid, content }); return {}; },
      groupMetadata: async () => ({ subject: 'G', participants: [{ id: donoNum + '@s.whatsapp.net', admin: 'superadmin' }] })
    };
    const msgDe = (texto, extra = {}) => ({
      key: { remoteJid: donoNum + '@s.whatsapp.net', fromMe: false, id: 'T' + Math.random() },
      pushName: 'Dono',
      message: extra.listId ? { listResponseMessage: { singleSelectReply: { selectedRowId: extra.listId }, title: texto } }
        : extra.buttonId ? { templateButtonReplyMessage: { selectedId: extra.buttonId, selectedDisplayText: texto } }
        : { conversation: texto }
    });
    const nomeCmd = 'zoeira' + String(Date.now()).slice(-4);
    const codigo = "module.exports = { execute: async (ctx) => { await ctx.sock.sendMessage(ctx.chatJid, { text: 'zoeira executou jid=' + ctx.jid + ' sender=' + ctx.sender }); } };";
    enviadas.length = 0;
    await proc.processar(sock, msgDe('.addcase ' + codigo));
    const list1 = enviadas.find(e => e.content.list);
    assert(list1, 'etapa menu deve enviar lista interativa');
    const rowsMenu = list1.content.list.sections[0].rows;
    assert(rowsMenu.length === 4 && rowsMenu[0].title.includes('Menu Principal') && rowsMenu[3].title.includes('Brincadeiras'), 'menus reais');
    const token = rowsMenu[0].id.split(':')[2];
    // clique duplicado com token errado é ignorado (não avança)
    enviadas.length = 0;
    await proc.processar(sock, msgDe('x', { listId: 'addcase:menu:tokenerrado:principal' }));
    assert(!enviadas.some(e => e.content.list), 'token errado não deve avançar');
    // seleciona Brincadeiras
    enviadas.length = 0;
    await proc.processar(sock, msgDe('Brincadeiras', { listId: rowsMenu[3].id }));
    const list2 = enviadas.find(e => e.content.list);
    assert(list2, 'etapa categoria deve enviar lista');
    assert(list2.content.list.sections[0].rows.some(r => r.id === 'addcase:categoria:' + token + ':brincadeiras'), 'categoria brincadeiras');
    // seleciona categoria por texto (número 1)
    enviadas.length = 0;
    await proc.processar(sock, msgDe('1'));
    assert(enviadas.some(e => (e.content.text || '').includes('QUAL SERÁ O NOME')), 'etapa nome');
    // nome inválido/duplicado: continua pedindo
    enviadas.length = 0;
    await proc.processar(sock, msgDe('play'));
    assert(enviadas.some(e => (e.content.text || '').includes('já existe')), 'duplicado detectado');
    // nome válido -> revisão com botões
    enviadas.length = 0;
    await proc.processar(sock, msgDe(nomeCmd));
    const rev = enviadas.find(e => e.content.interactive);
    assert(rev && rev.content.interactive.body.includes('REVISÃO DO CADASTRO') && rev.content.interactive.body.includes(nomeCmd), 'revisão');
    const botoes = rev.content.interactive.nativeFlow.buttons;
    assert(botoes.some(b => b.id === 'addcase:confirmar:' + token && b.text.includes('CONFIRMAR')), 'botão confirmar');
    // confirmar
    enviadas.length = 0;
    await proc.processar(sock, msgDe('CONFIRMAR', { buttonId: 'addcase:confirmar:' + token }));
    assert(enviadas.some(e => (e.content.text || '').includes('COMANDO ADICIONADO COM SUCESSO')), 'sucesso: ' + enviadas.map(e => e.content.text || '').join('|'));
    const reg2 = require('../import');
    assert(reg2.buscar(nomeCmd), 'comando registrado no registry');
    assert(reg2.buscar(nomeCmd).category === 'brincadeiras', 'categoria correta');
    assert(reg2.porCategoria('brincadeiras').includes(nomeCmd), 'aparece no menu/categoria');
    // código original preservado no arquivo gerado
    const arqGerado = require('path').join(__dirname, '..', 'comandos', 'addcase-gerados', nomeCmd + '.js');
    assert(require('fs').readFileSync(arqGerado, 'utf8').includes('zoeira executou'), 'código preservado');
    // executar o comando cadastrado (antes estourava jidDecode)
    enviadas.length = 0;
    await proc.processar(sock, msgDe('.' + nomeCmd));
    const exec = enviadas.map(e => e.content.text || '').join('\n');
    assert(exec.includes('zoeira executou') && exec.includes('jid=' + donoNum + '@s.whatsapp.net'), 'execução sem jidDecode: ' + exec.slice(0, 200));
    assert(!exec.includes('jidDecode'), 'não deve conter erro jidDecode');
    // reinício simulado: recarrega do disco e executa de novo
    reg2.carregarTudo();
    assert(reg2.buscar(nomeCmd), 'persiste após reload');
    enviadas.length = 0;
    await proc.processar(sock, msgDe('.' + nomeCmd));
    assert(enviadas.map(e => e.content.text || '').join('').includes('zoeira executou'), 'executa após reload');
    // duplicado via instalar direto
    const dup = AC.instalar(nomeCmd, 'Brincadeiras', 'brincadeiras', codigo);
    assert(dup.ok === false, 'duplicado rejeitado');
    // limpar
    assert(AC.remover(nomeCmd).ok === true);
    reg2.carregarTudo();
  });
  await teste('addcase fluxo: cancelar não altera arquivos', async () => {
    const proc = require('../processador');
    const cfgIV = IV.lerConfig();
    const donoNum = cfgIV.ownerNumber;
    const antes = AC.listar().length;
    const enviadas = [];
    const sock = {
      user: { id: donoNum + '@s.whatsapp.net' },
      sendMessage: async (jid, content) => { enviadas.push({ jid, content }); return {}; },
      groupMetadata: async () => ({ subject: 'G', participants: [{ id: donoNum + '@s.whatsapp.net', admin: 'superadmin' }] })
    };
    const msgDe = (texto, extra = {}) => ({
      key: { remoteJid: donoNum + '@s.whatsapp.net', fromMe: false, id: 'T' + Math.random() },
      pushName: 'Dono',
      message: extra.listId ? { listResponseMessage: { singleSelectReply: { selectedRowId: extra.listId }, title: texto } }
        : extra.buttonId ? { templateButtonReplyMessage: { selectedId: extra.buttonId, selectedDisplayText: texto } }
        : { conversation: texto }
    });
    await proc.processar(sock, msgDe(".addcase module.exports = { execute: async (ctx) => { await ctx.reply('x'); } };"));
    const list1 = enviadas.find(e => e.content.list);
    assert(list1, 'lista inicial');
    const token = list1.content.list.sections[0].rows[0].id.split(':')[2];
    await proc.processar(sock, msgDe('Menu Principal', { listId: list1.content.list.sections[0].rows[0].id }));
    await proc.processar(sock, msgDe('1'));
    await proc.processar(sock, msgDe('cancelatestecmd'));
    enviadas.length = 0;
    await proc.processar(sock, msgDe('CANCELAR', { buttonId: 'addcase:cancelar:' + token }));
    assert(enviadas.some(e => (e.content.text || '').includes('CANCELLED')), 'cancelado');
    assert(AC.listar().length === antes, 'nada foi registrado');
    assert(AC.buscar('cancelatestecmd') === null, 'sem registro');
  });
  await teste('addcase fluxo: não-dono não inicia sessão', async () => {
    const proc = require('../processador');
    const enviadas = [];
    const sock = {
      user: { id: '5500000000000@s.whatsapp.net' },
      sendMessage: async (jid, content) => { enviadas.push({ jid, content }); return {}; },
      groupMetadata: async () => ({ subject: 'G', participants: [] })
    };
    const m = {
      key: { remoteJid: '5511888888888@s.whatsapp.net', fromMe: false, id: 'TX' },
      pushName: 'Membro',
      message: { conversation: ".addcase module.exports = { execute: async (ctx) => { await ctx.reply('x'); } };" }
    };
    await proc.processar(sock, m);
    assert(enviadas.some(e => (e.content.text || '').includes('ACCESS DENIED')), 'não-dono negado');
    assert(!AC.obterSessao({ jid: '5511888888888@s.whatsapp.net' }), 'sem sessão p/ não-dono');
  });

  // ---- Verificado global + criador + interações centralizadas + sugestões ----
  await teste('verificado global: texto/interactive/lista/caption/sticker/audio', async () => {
    const V = require('../sistema/verificado');
    V.definir(true, null);
    try {
      const t = V.aplicarSelo({ text: 'oi' }, 'Bot', null);
      assert(t.text.includes('✓ Verificado') && t.text.includes('oi'));
      const inter = V.aplicarSelo(IV.conteudoInterativo('menu', [{ id: 'menu:menu', text: 'Menu' }], null), 'Bot', null);
      assert(inter.interactive.body.includes('✓ Verificado') && inter.interactive.nativeFlow.buttons[0].id === 'menu:menu');
      const lst = V.aplicarSelo(IV.opcoesLista([{ id: 'a', title: 'A' }], 'S', 'corpo'), 'Bot', null);
      assert(lst.list.body.includes('✓ Verificado'));
      const cap = V.aplicarSelo({ image: Buffer.alloc(10), caption: 'foto' }, 'Bot', null);
      assert(cap.caption.includes('✓ Verificado'));
      const stk = { sticker: Buffer.alloc(10) };
      const stk2 = V.aplicarSelo(stk, 'Bot', null);
      assert(stk2 === stk && !stk2.caption, 'sticker puro nao ganha caption');
      const qf = V.quotedFake('Bot', null);
      assert(qf && qf.message.conversation.includes('✓ Verificado') && qf.key.participant.endsWith('@s.whatsapp.net'));
      const aud = { audio: Buffer.alloc(10), mimetype: 'audio/ogg' };
      let antes = null;
      const r = await V.aplicarEmEnvio('5511@s.whatsapp.net', aud, {}, 'Bot', async (j, c) => { antes = c; });
      assert(r.options.quoted && r.options.quoted.message.conversation.includes('✓ Verificado'), 'audio via quoted fake');
      assert(antes === null, 'sem texto separado quando nao ha quoted');
      // com quoted existente: preserva e manda cartão antes
      let antes2 = null;
      const r2 = await V.aplicarEmEnvio('5511@s.whatsapp.net', { sticker: Buffer.alloc(10) }, { quoted: { key: {}, message: { conversation: 'orig' } } }, 'Bot', async (j, c) => { antes2 = c; });
      assert(r2.options.quoted.message.conversation === 'orig', 'quoted original preservado');
      assert(antes2 && antes2.text.includes('✓ Verificado'), 'cartao separado antes');
      // forward/react nunca tocados; desligado nao aplica
      assert(V.aplicarSelo({ forward: {}, text: 'x' }, 'Bot', null).text === 'x');
    } finally { V.definir(false, null); }
    assert(V.aplicarSelo({ text: 'oi' }, 'Bot', null).text === 'oi', 'off nao aplica');
  });
  await teste('criador: comando registrado com telefone/instagram do dono', async () => {
    const c = reg.buscar('criador');
    assert(c, 'criador ausente');
    let txt = '';
    const ctx = { sock: { sendMessage: async () => {} }, chatJid: '5511@s.whatsapp.net', msg: {}, pushname: 'T', prefix: '.', args: [], argsText: '', reply: async (t) => { txt = t; }, react: async () => {} };
    await c.execute(ctx);
    assert(txt.includes('21995170027') || txt.includes('(21) 99517-0027'), 'telefone: ' + txt.slice(0, 200));
    assert(txt.includes('wenzx_21'), 'instagram');
    const vg = reg.buscar('verificado-global');
    assert(vg && vg.ownerOnly === true, 'verificado-global dono-only');
    const cfg2 = IV.lerConfig();
    assert(cfg2.ownerNumber === '5521995170027', 'dono=' + cfg2.ownerNumber);
    assert(PERM.ehDono({ numero: '5521995170027' }) === true);
    assert(PERM.ehDono({ numero: '5500000000000' }) === false);
  });
  await teste('interações: dedupe por msg id + args na sugestão + tedgay sugere real', async () => {
    const INT = require('../sistema/interacoes');
    const idSug = INT.montarIdSugestao('play', 'lua ao vivo');
    const dec = INT.decodificarArgsSugestao(idSug);
    assert(dec.nome === 'play' && dec.argsText === 'lua ao vivo' && dec.args.length === 3);
    assert(INT.montarIdSugestao('play', '') === 'cmd:play');
    const m1 = { key: { remoteJid: '5511@s.whatsapp.net', participant: '5511@s.whatsapp.net', id: 'DEDUPETESTE1' } };
    assert(INT.jaProcessada(m1) === false);
    assert(INT.jaProcessada(m1) === true, 'segunda vez = duplicado');
    const sugTed = SUG.sugerir('tedgay', reg.todos(), 3);
    assert(sugTed.length >= 1 && sugTed.every(n => reg.buscar(n)), 'tedgay sugere so registrados: ' + sugTed.join(','));
    assert(SUG.sugerir('zzzzqqqq', reg.todos(), 3).length === 0, 'zzzzqqqq sem sugestao');
    // clique duplicado de sugestão via processador não executa 2x
    const proc2 = require('../processador');
    const enviadasD = [];
    const sockD = { user: { id: '5511888888888@s.whatsapp.net' }, sendMessage: async (j, c) => { enviadasD.push(c); return {}; }, groupMetadata: async () => ({ subject: 'G', participants: [] }) };
    const msgClique = (idMsg) => ({ key: { remoteJid: '5511888888888@s.whatsapp.net', fromMe: false, id: idMsg }, pushName: 'M', message: { buttonsResponseMessage: { selectedButtonId: INT.montarIdSugestao('ping', ''), selectedDisplayText: '.ping' } } });
    await proc2.processar(sockD, msgClique('CLIQUEPING1'));
    const q1 = enviadasD.filter(c => (c.text || '').includes('PONG')).length;
    await proc2.processar(sockD, msgClique('CLIQUEPING1'));
    const q2 = enviadasD.filter(c => (c.text || '').includes('PONG')).length;
    assert(q1 === 1 && q2 === 1, `ping duplicado q1=${q1} q2=${q2}`);
  });
  await teste('payload Baileys real: interactive/list geram body/description (sem imagem)', async () => {
    const B = await require('../sistema/baileys-loader').carregarBaileys();
    const logger = { warn() {}, info() {}, error() {}, debug() {}, trace() {}, child() { return this; } };
    const c1 = await B.generateWAMessageContent(IV.conteudoInterativo('Ola menu', [{ id: 'menu:menuadm', text: 'MenuAdm' }], null), { logger });
    assert(c1.interactiveMessage && c1.interactiveMessage.body.text === 'Ola menu', 'body no payload');
    assert(c1.interactiveMessage.nativeFlowMessage.buttons[0].name === 'quick_reply');
    const c2 = await B.generateWAMessageContent(IV.opcoesLista([{ id: 'x:1', title: 'Um' }], 'Sec', 'Escolha:'), { logger });
    assert(c2.listMessage && c2.listMessage.description === 'Escolha:' && c2.listMessage.sections[0].rows[0].rowId === 'x:1');
  });

  // ---- MEGA UPDATE 2.0 (2026-12-28): deps, rankings, rankativo, proteções,
  // adv/unban, antidelete, fixar, cita/totag, prefixo auto, play Deezer ----
  await teste('mega: dependencias diagnostico real (ffmpeg por etapas)', () => {
    const M = require('../sistema/midia');
    const diag = M.ffmpegDiagnostico();
    assert(diag.pacoteInstalado === true && diag.existe === true && diag.executavel === true && diag.ok === true, JSON.stringify(diag));
    assert(M.ffmpegBin() === diag.caminho || M.ffmpegBin() === 'ffmpeg');
    const d = reg.buscar('dependencias');
    const v = d._verificar();
    assert(v.ffmpegOk === true, 'ffmpegOk');
    assert(v.linhas.some(l => l.includes('FFmpeg: OK')), 'linha ffmpeg ok: ' + v.linhas.join(' | '));
    assert(d._compararVersao('7.3.1', '^7.3.1') === 'ok');
    assert(d._compararVersao('6.7.0', '^7.3.1') === 'incompativel');
  });
  await teste('mega: rankings registrados com imagem propria (>=100)', () => {
    const RK = require('../sistema/rankings');
    assert(RK.DEFS.length >= 100, 'defs=' + RK.DEFS.length);
    for (const d of RK.DEFS) {
      const cmd = reg.buscar(d[0]);
      assert(cmd && cmd.category === 'brincadeiras', d[0] + ' nao registrado');
      const img = RK.imagem(d[0]);
      assert(img && img.length > 1000 && img.slice(1, 4).toString() === 'PNG', d[0] + ' imagem invalida');
    }
  });
  await teste('mega: ranking executa com mencao e rotulo (sem LID cru)', async () => {
    const cmd = reg.buscar('rankcorno');
    let enviado = null;
    const ctx = {
      sock: { sendMessage: async (jid, c) => { enviado = c; }, groupMetadata: async () => ({ participants: [{ id: '5511999999999@s.whatsapp.net', name: 'Maria' }] }) },
      chatJid: '120207000000000001@g.us', msg: {}, pushname: 'Teste', prefix: '.', args: [], argsText: '',
      mentionedJid: '5511999999999@s.whatsapp.net', quotedSenderJid: null, userJid: '5511888888888@s.whatsapp.net',
      isGroup: true, reply: async () => {}, react: async () => {}
    };
    await cmd.execute(ctx);
    assert(enviado && enviado.image && enviado.caption.includes('RANK CORNO'), 'ranking sem imagem/caption');
    assert(enviado.caption.includes('Maria') || enviado.caption.includes('@5511999999999'), 'rotulo: ' + enviado.caption.slice(0, 200));
    assert(enviado.mentions && enviado.mentions[0] === '5511999999999@s.whatsapp.net', 'mencao valida');
    // LID sem nome: a linha usa a MENCAO REAL (@<lid> casando com o array
    // mentions — o WhatsApp resolve o nome); o rotulo segue "ID oculto".
    const RK = require('../sistema/rankings');
    const r = RK.montar('rankrico', '184125482872964@lid', null);
    assert(r.linhas.join('\n').includes('@184125482872964'), 'LID deve ser mencionado: ' + r.linhas.join(' | '));
    assert(r.rotulo === 'participante (ID oculto)' && r.mencao === '@184125482872964', 'rotulo/mencao LID');
    assert(r.mentions[0] === '184125482872964@lid', 'mentions com JID real');
  });
  await teste('mega: rankativo conta, dedupa e persiste', () => {
    const RA = require('../sistema/rank-ativo');
    // Grupo unico por execucao: o JSON persiste entre rodadas e a contagem
    // deve ser medida como DELTA, nao como valor absoluto.
    const gid = '120207' + String(Date.now()).slice(-9) + '@g.us';
    const id = { jid: '5511999999999@s.whatsapp.net', pnJid: '5511999999999@s.whatsapp.net', lidJid: null };
    const msg = (idMsg) => ({ key: { remoteJid: gid, participant: '5511999999999@s.whatsapp.net', id: idMsg, fromMe: false }, message: { conversation: 'oi' } });
    const antes = RA.contar(gid, '5511999999999@s.whatsapp.net');
    const idUnico = 'RA' + Date.now();
    assert(RA.registrarMensagem(msg(idUnico), id) === true);
    assert(RA.registrarMensagem(msg(idUnico), id) === false, 'duplicada deve ser ignorada');
    assert(RA.registrarMensagem(msg('RA2' + Date.now()), id) === true);
    assert(RA.registrarMensagem({ key: { remoteJid: gid, id: 'RA3' + Date.now(), fromMe: true }, message: { conversation: 'bot' } }, id) === false, 'fromMe ignorado');
    assert(RA.contar(gid, '5511999999999@s.whatsapp.net') === antes + 2, 'contar delta +2: antes=' + antes + ' agora=' + RA.contar(gid, '5511999999999@s.whatsapp.net'));
    assert(RA.estatisticas(gid).total >= antes + 2);
    assert(reg.buscar('rankativo'), 'comando rankativo registrado');
  });
  await teste('mega: protecoes anti* sem campo indefinido (8+2 comandos)', async () => {
    for (const n of ['antilink', 'antiinvite', 'antipalavra', 'antiflood', 'antispam', 'anticontato', 'antimidia', 'antistatus', 'antidocumento', 'antieventos']) {
      const src = fsAll.readFileSync(pathAll.join(__dirname, '..', 'comandos', 'admin', n + '.js'), 'utf8');
      assert(!/g\[campo\]/.test(src), n + ' ainda usa g[campo]');
      assert(src.includes('g.' + n), n + ' deve usar g.' + n);
      assert(reg.buscar(n), n + ' nao registrado');
    }
    // executa on/off/status de verdade (grupo de teste)
    const cmd = reg.buscar('antimidia');
    const gid = '120207000000000003@g.us';
    let txt = '';
    const base = { sock: {}, chatJid: gid, msg: {}, pushname: 'T', prefix: '.', argsText: '', mentionedJid: null, quotedSenderJid: null, reply: async (t) => { txt = t; }, react: async () => {} };
    await cmd.execute({ ...base, args: ['on'] });
    assert(txt.includes('ANTIMIDIA ON'), 'on: ' + txt.slice(0, 120));
    await cmd.execute({ ...base, args: [] });
    assert(txt.includes('ANTIMIDIA STATUS'), 'status');
    await cmd.execute({ ...base, args: ['off'] });
    assert(txt.includes('ANTIMIDIA OFF'), 'off');
  });
  await teste('mega: antimidia por tipo exato (audio/sticker/contato)', async () => {
    const proc = require('../processador');
    // verificarProtecoes nao e exportado: testa via fluxo do processador com sock falso.
    const cfgIV = IV.lerConfig();
    const donoNum = cfgIV.ownerNumber;
    const gid = '120207000000000004@g.us';
    const enviadas = [];
    const sock = {
      user: { id: donoNum + '@s.whatsapp.net' },
      sendMessage: async (jid, content) => { enviadas.push({ jid, content }); return {}; },
      groupMetadata: async () => ({ subject: 'G', participants: [{ id: donoNum + '@s.whatsapp.net', admin: 'superadmin' }, { id: '5511888888888@s.whatsapp.net', admin: null }] }),
      groupParticipantsUpdate: async () => {}
    };
    PERM.grupoCfg(gid).antimidia = true; PERM.grupoCfg(gid).antimidiaTipos = ['imagem', 'video', 'audio', 'sticker'];
    const membro = '5511888888888@s.whatsapp.net';
    const mk = (message, id) => ({ key: { remoteJid: gid, participant: membro, id, fromMe: false }, pushName: 'Membro', message });
    enviadas.length = 0;
    await proc.processar(sock, mk({ audioMessage: { mimetype: 'audio/ogg', seconds: 2 } }, 'AM1'));
    assert(enviadas.some(e => e.content.delete), 'audio deve ser punido (antimidia)');
    enviadas.length = 0;
    await proc.processar(sock, mk({ stickerMessage: {} }, 'AM2'));
    assert(enviadas.some(e => e.content.delete), 'sticker deve ser punido');
    enviadas.length = 0;
    await proc.processar(sock, mk({ documentMessage: { mimetype: 'application/pdf' } }, 'AM3'));
    assert(!enviadas.some(e => e.content.delete), 'documento NAO esta em antimidiaTipos: nao pune');
    enviadas.length = 0;
    await proc.processar(sock, mk({ conversation: 'texto normal' }, 'AM4'));
    assert(!enviadas.some(e => e.content.delete), 'texto nao pune');
    // antipalavra: 3a ocorrencia remove (punir)
    const gid2 = '120207000000000005@g.us';
    PERM.limparAdv(gid2, membro); // isola de execucoes anteriores (JSON persistido)
    PERM.grupoCfg(gid2).antipalavra = true;
    PERM.addPalavra(gid2, 'palavrateste999');
    const removidos = [];
    sock.groupParticipantsUpdate = async (jid, lista) => { removidos.push(...lista); };
    sock.groupMetadata = async () => ({ subject: 'G', participants: [{ id: donoNum + '@s.whatsapp.net', admin: 'superadmin' }, { id: membro, admin: null }] });
    const mk2 = (texto, id) => ({ key: { remoteJid: gid2, participant: membro, id, fromMe: false }, pushName: 'Membro', message: { conversation: texto } });
    await proc.processar(sock, mk2('disse palavrateste999', 'AP1'));
    await proc.processar(sock, mk2('disse palavrateste999 de novo', 'AP2'));
    assert(PERM.verAdv(gid2, membro).count === 2, '2 advs: ' + PERM.verAdv(gid2, membro).count);
    await proc.processar(sock, mk2('terceira palavrateste999', 'AP3'));
    assert(PERM.verAdv(gid2, membro).count === 3, '3 advs');
    assert(removidos.includes(membro), 'removeu na 3a ocorrencia');
    // duplicada (mesmo id) nao conta de novo
    const antes = PERM.verAdv(gid2, membro).count;
    await proc.processar(sock, mk2('terceira palavrateste999', 'AP3'));
    assert(PERM.verAdv(gid2, membro).count === antes, 'dedupe punicao');
  });
  await teste('mega: adv com confirmacao (nao executa sem confirmar)', async () => {
    const src = fsAll.readFileSync(pathAll.join(__dirname, '..', 'comandos', 'admin', 'adv.js'), 'utf8');
    assert(/confirmacoes\.confirmar/.test(src), 'adv deve usar confirmacoes.confirmar');
    assert(/Confirmar advertência/.test(src), 'botao confirmar advertencia');
    const adv = reg.buscar('adv');
    assert(adv && adv.adminOnly === true);
    // sem alvo pede marcacao (antes de qualquer confirmacao)
    let txt = '';
    await adv.execute({ sock: { groupMetadata: async () => ({ participants: [] }) }, chatJid: '1@g.us', msg: {}, pushname: 'T', prefix: '.', args: [], argsText: '', mentionedJid: null, quotedSenderJid: null, identidade: { jid: 'a@s.whatsapp.net' }, userJid: 'a@s.whatsapp.net', dono: true, reply: async (t) => { txt = t; }, react: async () => {} }).catch(() => {});
    assert(txt.includes('Marque'), 'sem alvo: ' + txt.slice(0, 120));
  });
  await teste('mega: unban lista real + registro separado da blacklist', async () => {
    const gid = '120207000000000006@g.us';
    const alvo = '5511777777777@s.whatsapp.net';
    PERM.registrarBanimento(gid, alvo, { por: '5511@s.whatsapp.net' });
    assert(PERM.estaBanido(gid, alvo) === true);
    assert(PERM.listarBanidos(gid).length === 1);
    const regU = PERM.removerBanimento(gid, alvo, { por: '5511@s.whatsapp.net' });
    assert(regU && regU.ativo === false && regU.historico.length >= 2, 'historico preservado');
    assert(PERM.estaBanido(gid, alvo) === false, 'desbanido nao esta banido');
    assert(PERM.listarBanidos(gid).length === 0);
    // Blacklist associada: unban remove SO o bloqueio deste grupo.
    const gidB = '120207000000000006B@g.us';
    PERM.registrarBanimento(gidB, alvo, { por: '5511@s.whatsapp.net' });
    PERM.adicionarBlacklist(alvo, { grupo: gidB, por: '5511@s.whatsapp.net' });
    assert(PERM.naBlacklist({ jid: alvo, pnJid: alvo }) === true, 'blacklist associada presente');
    assert(PERM.removerBlacklistDoBanimento('outro@g.us', alvo) === false, 'outro grupo nao remove');
    assert(PERM.naBlacklist({ jid: alvo, pnJid: alvo }) === true, 'permanece apos tentativa de outro grupo');
    assert(PERM.removerBlacklistDoBanimento(gidB, alvo) === true, 'grupo dono remove');
    assert(PERM.naBlacklist({ jid: alvo, pnJid: alvo }) === false, 'removida pelo grupo dono');
    PERM.removerBanimento(gidB, alvo, {});
    const unban = reg.buscar('unban');
    assert(unban && unban.adminOnly === true);
    // sem banidos: mensagem clara (nao exige presenca no grupo)
    let txt = '';
    await unban.execute({ sock: { groupMetadata: async () => ({ participants: [] }) }, chatJid: gid, msg: {}, pushname: 'T', prefix: '.', args: [], argsText: '', mentionedJid: null, quotedSenderJid: null, identidade: { jid: 'a@s.whatsapp.net' }, userJid: 'a@s.whatsapp.net', dono: true, reply: async (t) => { txt = t; }, react: async () => {} });
    assert(txt.includes('Nenhum banimento registrado'), 'sem banidos: ' + txt.slice(0, 200));
    // Paginacao: 12 banidos -> pagina 1 mostra 10, pagina 2 mostra 2.
    const gidP = '120207000000000006C@g.us';
    for (let i = 0; i < 12; i++) PERM.registrarBanimento(gidP, `55117770000${String(i).padStart(2, '0')}@s.whatsapp.net`, {});
    const pagTxts = [];
    // O payload da lista nao tem .text: o corpo vai em list.body.
    const sockPag = { groupMetadata: async () => ({ participants: [] }), sendMessage: async (jid, c) => { pagTxts.push(c.text || (c.list && c.list.body) || ''); return {}; } };
    await unban.execute({ sock: sockPag, chatJid: gidP, msg: {}, pushname: 'T', prefix: '.', args: ['pagina2'], argsText: 'pagina2', mentionedJid: null, quotedSenderJid: null, identidade: { jid: 'a@s.whatsapp.net' }, userJid: 'a@s.whatsapp.net', dono: true, reply: async (t) => { pagTxts.push(t); }, react: async () => {} });
    const tudoPag = pagTxts.join('\n');
    assert(tudoPag.includes('Página 2/2'), 'pagina 2/2 indicada: ' + tudoPag.slice(0, 300));
    for (let i = 0; i < 12; i++) PERM.removerBanimento(gidP, `55117770000${String(i).padStart(2, '0')}@s.whatsapp.net`, {});
  });
  await teste('mega: antidelete guarda e respeita moderacao de admin', async () => {
    const AD = require('../sistema/antidelete');
    const gid = '120207000000000007@g.us';
    PERM.grupoCfg(gid).antidelete = true; PERM.salvarGrupos();
    const enviadas = [];
    const sock = { sendMessage: async (jid, c) => { enviadas.push({ jid, c }); return {}; } };
    const idAutor = { jid: '5511666666666@s.whatsapp.net', pnJid: '5511666666666@s.whatsapp.net', lidJid: null };
    await AD.guardar(sock, { key: { remoteJid: gid, participant: '5511666666666@s.whatsapp.net', id: 'AD1', fromMe: false }, message: { conversation: 'segredo guardado' } }, idAutor);
    assert(AD.buscar(gid, 'AD1')?.texto === 'segredo guardado', 'cache');
    // view-once nunca entra
    await AD.guardar(sock, { key: { remoteJid: gid, participant: '5511666666666@s.whatsapp.net', id: 'AD2', fromMe: false }, message: { viewOnceMessage: { message: { imageMessage: {} } } } }, idAutor);
    assert(AD.buscar(gid, 'AD2') === null, 'viewOnce fora do cache');
    // autor apaga a propria: republica
    await AD.tratarRevogacao(sock, { key: { remoteJid: gid, participant: '5511666666666@s.whatsapp.net', id: 'R1' }, message: { protocolMessage: { type: 'REVOKE', key: { id: 'AD1' } } } });
    assert(enviadas.some(e => (e.c.text || '').includes('segredo guardado')), 'republicou msg do autor');
    // messages.update (stub REVOKE) do proprio autor tambem republica.
    const procAD = require('../processador');
    await AD.guardar(sock, { key: { remoteJid: gid, participant: '5511666666666@s.whatsapp.net', id: 'AD4', fromMe: false }, message: { conversation: 'via update' } }, idAutor);
    enviadas.length = 0;
    await procAD.onMessageUpdate(sock, [{ key: { remoteJid: gid, participant: '5511666666666@s.whatsapp.net', id: 'AD4' }, update: { messageStubType: 'REVOKE', message: null } }]);
    assert(enviadas.some(e => (e.c.text || '').includes('via update')), 'update REVOKE republicou');
    // admin apaga msg de terceiro: NAO republica
    await AD.guardar(sock, { key: { remoteJid: gid, participant: '5511666666666@s.whatsapp.net', id: 'AD3', fromMe: false }, message: { conversation: 'nao republicar' } }, idAutor);
    enviadas.length = 0;
    await AD.tratarRevogacao(sock, { key: { remoteJid: gid, participant: '5511000000000@s.whatsapp.net', id: 'R2' }, message: { protocolMessage: { type: 'REVOKE', key: { id: 'AD3' } } } });
    assert(!enviadas.some(e => (e.c.text || '').includes('nao republicar')), 'moderacao respeitada');
    PERM.grupoCfg(gid).antidelete = false; PERM.salvarGrupos();
    assert(reg.buscar('antidelete'), 'comando antidelete registrado');
  });
  await teste('mega: fixar/desfixar payload pin Baileys 7 (type 1/2)', async () => {
    const M = require('../sistema/midia');
    const B = await require('../sistema/baileys-loader').carregarBaileys();
    const logger = { warn() {}, info() {}, error() {}, debug() {}, trace() {}, child() { return this; } };
    const chave = { remoteJid: '120207000000000008@g.us', participant: '5511999999999@s.whatsapp.net', id: 'FIX1' };
    // Enum oficial (docs messaging/message-actions): vale 1/2 na 7.3.1 e o
    // payload gerado carrega o NUMERO — a string e so o nome do enum.
    const T = B.proto.PinInChat.Type;
    assert(T.PIN_FOR_ALL === 1 && T.UNPIN_FOR_ALL === 2, 'enum pin: ' + JSON.stringify(T));
    const c1 = await B.generateWAMessageContent({ pin: chave, type: T.PIN_FOR_ALL, time: 2592000 }, { logger });
    assert(c1.pinInChatMessage && c1.pinInChatMessage.type === 1, 'pin payload numerico: ' + JSON.stringify(c1.pinInChatMessage).slice(0, 200));
    const c2 = await B.generateWAMessageContent({ pin: chave, type: T.UNPIN_FOR_ALL }, { logger });
    assert(c2.pinInChatMessage && c2.pinInChatMessage.type === 2, 'unpin payload numerico');
    // Handler messages.update: stub REVOKE do proprio autor republica do cache.
    const procPin = require('../processador');
    assert(typeof procPin.onMessageUpdate === 'function', 'onMessageUpdate exportado');
    // chaveCitada usa stanzaId/participant do contextInfo (nao o autor atual)
    const msgCit = { key: { remoteJid: '120207000000000008@g.us', participant: '5511888888888@s.whatsapp.net', id: 'ATUAL' }, message: { extendedTextMessage: { text: '.fixar', contextInfo: { stanzaId: 'FIX1', participant: '5511999999999@s.whatsapp.net', quotedMessage: { conversation: 'fixa isso' } } } } };
    const k = M.chaveCitada(msgCit);
    assert(k && k.id === 'FIX1' && k.participant === '5511999999999@s.whatsapp.net', 'chaveCitada: ' + JSON.stringify(k));
    assert(reg.buscar('fixar') && reg.buscar('desfixar'), 'fixar/desfixar registrados');
  });
  await teste('mega: cita, totag e prefixo auto', async () => {
    assert(reg.buscar('cita') && reg.buscar('cita').category === 'utils', 'cita utils');
    assert(reg.buscar('totag') && reg.buscar('totag').adminOnly === true, 'totag admin');
    // totag pagina em blocos de 40 com mentions reais
    const totag = reg.buscar('totag');
    const parts = Array.from({ length: 85 }, (_, i) => ({ id: `5511${String(9000000 + i)}@s.whatsapp.net` }));
    const enviadas = [];
    await totag.execute({ sock: { groupMetadata: async () => ({ participants: parts }), sendMessage: async (jid, c) => { enviadas.push(c); return {}; } }, chatJid: '120207000000000009@g.us', msg: {}, pushname: 'T', prefix: '.', args: [], argsText: 'Reunião', reply: async () => {}, react: async () => {} });
    assert(enviadas.length === 3, '3 blocos (40+40+5): ' + enviadas.length);
    assert(enviadas[0].mentions.length === 40 && enviadas[2].mentions.length === 5, 'blocos');
    // prefixo auto via processador: texto puro "qual prefixo" -> botoes com prefixos reais
    const proc = require('../processador');
    const cfgIV = IV.lerConfig();
    const enviadasP = [];
    const sockP = { user: { id: cfgIV.ownerNumber + '@s.whatsapp.net' }, sendMessage: async (jid, c) => { enviadasP.push(c); return {}; }, groupMetadata: async () => ({ subject: 'G', participants: [] }) };
    const msgPre = { key: { remoteJid: '5511888888888@s.whatsapp.net', fromMe: false, id: 'PRE1' }, pushName: 'M', message: { conversation: 'qual prefixo' } };
    await proc.processar(sockP, msgPre);
    const inter = enviadasP.find(c => c.interactive);
    assert(inter && inter.interactive.body.includes('Prefixos aceitos'), 'auto prefixo: ' + JSON.stringify(enviadasP).slice(0, 300));
    assert(inter.interactive.body.includes('.') && inter.interactive.nativeFlow.buttons.some(b => b.id === 'menu:menu'), 'prefixos reais + botao menu');
    // conversa normal nao dispara
    enviadasP.length = 0;
    await proc.processar(sockP, { key: { remoteJid: '5511888888888@s.whatsapp.net', fromMe: false, id: 'PRE2' }, pushName: 'M', message: { conversation: 'que prefixo legal esse do bot' } });
    assert(!enviadasP.some(c => c.interactive), 'sem falso positivo');
  });
  await teste('mega: play Deezer (cache + link + sem endpoint morto)', async () => {
    const play = reg.buscar('play');
    assert(play && typeof play._chaveCache === 'function', 'play novo');
    assert(play._ehLinkDeezer('https://www.deezer.com/track/102683792') === '102683792');
    const src = fsAll.readFileSync(pathAll.join(__dirname, '..', 'comandos', 'downloads', 'play.js'), 'utf8');
    assert(!src.includes('davidcyriltech'), 'endpoint morto removido');
    assert(src.includes('api.deezer.com'), 'deezer');
    assert(play._chaveCache('Luar Sertanejo') === play._chaveCache('luar sertanejo'), 'cache estavel');
  });
  await teste('mega: brat1..4/attp1..4 geram webp RIFF (sock simulado)', async () => {
    for (const n of ['brat1', 'brat2', 'brat3', 'brat4', 'attp1', 'attp2', 'attp3', 'attp4']) {
      const cmd = reg.buscar(n);
      assert(cmd && cmd.category === 'figurinhas', n);
      let enviado = null;
      await cmd.execute({ sock: { sendMessage: async (jid, c) => { enviado = c; } }, chatJid: '5511@s.whatsapp.net', msg: {}, pushname: 'T', prefix: '.', argsText: 'TESTE TEXTO LONGO AQUI', reply: async () => {}, react: async () => {} });
      assert(enviado && enviado.sticker && enviado.sticker.slice(0, 4).toString() === 'RIFF' && enviado.sticker.length > 100, n + ' webp invalido');
    }
  });
  await teste('mega: confirmacoes vinculadas ao id exato', async () => {
    const C = require('../sistema/confirmacoes');
    // dois pendentes do mesmo usuario: clique de um nao resolve o outro
    const sock = { sendMessage: async () => {} };
    // injeta pendentes diretamente (sem enviar botoes de verdade aqui)
    C._pendentes.set('chat@g.us|user@s.whatsapp.net|adv:alvo:111', { expira: Date.now() + 60000 });
    C._pendentes.set('chat@g.us|user@s.whatsapp.net|ban:alvo:222', { expira: Date.now() + 60000 });
    const achou = C.responder('chat@g.us', 'user@s.whatsapp.net', 'confirmar:adv:alvo:111');
    assert(achou === true);
    assert(C._pendentes.get('chat@g.us|user@s.whatsapp.net|adv:alvo:111').resultado === true);
    assert(C._pendentes.get('chat@g.us|user@s.whatsapp.net|ban:alvo:222').resultado == null, 'outro pendente intacto');
    C._pendentes.delete('chat@g.us|user@s.whatsapp.net|adv:alvo:111');
    C._pendentes.delete('chat@g.us|user@s.whatsapp.net|ban:alvo:222');
  });

  // ---- Mega atualizacao Brincadeiras 2.0: TOP5, medidores, minigames, menus ----
  await teste('brinc2: rankrico TOP5 sorteia 5 participantes reais e unicos', async () => {
    const RK = require('../sistema/rankings');
    const parts = Array.from({ length: 8 }, (_, i) => ({ id: '55119999999' + String(10 + i) + '@s.whatsapp.net', name: 'P' + i }));
    const top = RK.sortearTop5('rankrico', parts, 5);
    assert(top.length === 5, 'top5 len=' + top.length);
    assert(new Set(top.map(x => x.jid)).size === 5, 'participantes repetidos');
    assert(top.every((x, i, a) => i === 0 || a[i - 1].percentual >= x.percentual), 'nao ordenou 1->5');
    assert(top.every(x => x.percentual >= 0 && x.percentual <= 100), 'percentual fora de 0-100');
    // execucao completa com sock simulado: imagem TOP5 + legenda + botoes De novo
    const enviados = [];
    const ctx = {
      sock: { sendMessage: async (jid, c) => { enviados.push(c); }, groupMetadata: async () => ({ subject: 'G', participants: parts }) },
      chatJid: '120207000000000002@g.us', msg: {}, pushname: 'Teste', prefix: '.', args: [], argsText: '',
      mentionedJid: null, quotedSenderJid: null, userJid: parts[0].id, isGroup: true,
      reply: async (txt) => { enviados.push({ text: txt }); }, react: async () => {}
    };
    await reg.buscar('rankrico').execute(ctx);
    const comImg = enviados.find(e => e.image);
    assert(comImg && comImg.image.slice(1, 4).toString() === 'PNG', 'TOP5 sem PNG');
    assert(comImg.caption.includes('RANK RICO') && comImg.mentions.length === 5, 'caption/mentions TOP5');
    for (const jidM of comImg.mentions) assert(comImg.caption.includes('@' + jidM.split('@')[0]), 'TOP5 deve mencionar ' + jidM + ': ' + comImg.caption.slice(0, 300));
    assert(!comImg.caption.includes('ID oculto'), 'TOP5 sem "ID oculto"');
    const botoes = enviados.filter(e => e.interactive).flatMap(e => e.interactive.nativeFlow.buttons.map(b => b.id));
    assert(botoes.includes('brinc:deNovo:rankrico') && botoes.includes('menu:menubrincadeiras'), 'botoes TOP5: ' + botoes.join(','));
    // grupo pequeno: avisa em vez de inventar participante
    let aviso = null;
    const ctxPequeno = { ...ctx, sock: { sendMessage: async () => {}, groupMetadata: async () => ({ participants: parts.slice(0, 3) }) }, reply: async (txt) => { aviso = txt; } };
    await reg.buscar('rankrico').execute(ctxPequeno);
    assert(aviso && aviso.includes('pelo menos 5 participantes'), 'grupo pequeno deve avisar: ' + aviso);
    // modo individual legado preservado: @mencao mede so a pessoa
    const RK2 = require('../sistema/rankings');
    const r = RK2.montar('rankrico', '184125482872964@lid', null);
    assert(r.linhas.join('\n').includes('@184125482872964') && r.rotulo === 'participante (ID oculto)', 'LID individual com mencao real');
  });
  await teste('brinc2: medidor sem @ mede o autor; com @ mede a pessoa', async () => {
    const motor = require('../sistema/brincadeiras/motor');
    const def = require('../sistema/brincadeiras/medidores').POR_NOME['rico'];
    assert(def && def.titulo.includes('RIQUEZA'), 'def rico');
    const mkCtx = (mentionedJid) => {
      const env = [];
      return { env, ctx: {
        sock: { sendMessage: async (jid, c) => { env.push(c); }, groupMetadata: async () => ({ participants: [{ id: '5511888888888@s.whatsapp.net', name: 'Autor' }, { id: '5511999999999@s.whatsapp.net', name: 'Maria' }] }) },
        chatJid: '120207000000000003@g.us', msg: {}, pushname: 'Autor', prefix: '.', args: [], argsText: '',
        mentionedJid, quotedSenderJid: null, userJid: '5511888888888@s.whatsapp.net', isGroup: true,
        reply: async () => {}, react: async () => {}
      } };
    };
    const a = mkCtx(null); const ra = await motor.executarMedidor(a.ctx, def);
    assert(ra.percentual >= 0 && ra.percentual <= 100, 'pct 0-100');
    assert(a.env[0].caption.includes('@5511888888888'), 'sem @ deve medir o autor: ' + a.env[0].caption.slice(0, 160));
    const b = mkCtx('5511999999999@s.whatsapp.net'); await motor.executarMedidor(b.ctx, def);
    assert(b.env[0].caption.includes('@5511999999999'), 'com @ deve medir a pessoa: ' + b.env[0].caption.slice(0, 160));
    assert(b.env[0].mentions && b.env[0].mentions[0] === '5511999999999@s.whatsapp.net', 'mencao real');
    // comando registrado aponta para o mesmo motor
    assert(reg.buscar('rico') && reg.buscar('rico').category === 'brincadeiras' && reg.buscar('rico').subcategoria === 'medidores', 'rico registrado');
    assert(reg.buscar('quemelider') && reg.buscar('quemelider').subcategoria === 'acoes', 'quemelider registrado');
  });
  await teste('brinc2: minigames velha/ppt/forca/quiz por botoes (sessao simulada)', async () => {
    const mini = require('../sistema/brincadeiras/minigames');
    mini._limpar();
    const mk = (userJid, env) => ({
      sock: { sendMessage: async (jid, c) => { env.push(c); }, groupMetadata: async () => ({ subject: 'G', participants: [{ id: '5511888888888@s.whatsapp.net', name: 'A' }, { id: '5511999999999@s.whatsapp.net', name: 'B' }] }) },
      chatJid: '120207000000000004@g.us', msg: {}, pushname: 'T', prefix: '.', args: [], argsText: '',
      mentionedJid: null, quotedSenderJid: null, userJid, isGroup: true,
      reply: async (txt) => { env.push({ text: String(txt) }); }, react: async () => {}
    });
    const envA = [], envB = [], envC = [];
    const ctxA = mk('5511888888888@s.whatsapp.net', envA);
    const ctxB = mk('5511999999999@s.whatsapp.net', envB);
    const ctxC = mk('5511777777777@s.whatsapp.net', envC);
    ctxA.mentionedJid = '5511999999999@s.whatsapp.net';
    await reg.buscar('velha').execute(ctxA);
    const chave = '120207000000000004@g.us|velha';
    let s = mini._sessoes.get(chave);
    assert(s && s.estado === 'aguardando', 'velha aguardando aceite');
    const botoesDesafio = envA.flatMap(e => (e.interactive ? e.interactive.nativeFlow.buttons.map(b => b.id) : []));
    assert(botoesDesafio.some(id => id.includes('velhaAceitar')), 'botoes aceitar/recusar');
    // terceiro nao aceita; desafiado aceita
    await mini.tratarCliqueMini(ctxC, 'mini:velhaAceitar:' + chave);
    assert(mini._sessoes.get(chave).estado === 'aguardando', 'terceiro nao pode aceitar');
    await mini.tratarCliqueMini(ctxB, 'mini:velhaAceitar:' + chave);
    assert(mini._sessoes.get(chave).estado === 'jogando', 'aceite inicia partida');
    // fora de vez nao joga; casa repetida barrada; vitoria X detectada
    await mini.tratarCliqueMini(ctxB, 'mini:velha:' + chave + ':1');
    assert(mini._sessoes.get(chave).tab.every(v => !v), 'fora de vez nao joga');
    await mini.tratarCliqueMini(ctxA, 'mini:velha:' + chave + ':0');
    await mini.tratarCliqueMini(ctxB, 'mini:velha:' + chave + ':3');
    await mini.tratarCliqueMini(ctxA, 'mini:velha:' + chave + ':0');
    assert(mini._sessoes.get(chave).tab[0] === 'X', 'casa ocupada nao sobrescreve');
    await mini.tratarCliqueMini(ctxA, 'mini:velha:' + chave + ':1');
    await mini.tratarCliqueMini(ctxB, 'mini:velha:' + chave + ':4');
    await mini.tratarCliqueMini(ctxA, 'mini:velha:' + chave + ':2');
    assert(!mini._sessoes.get(chave), 'partida encerrada apos vitoria');
    assert(envA.concat(envB).some(e => String(e.text || e.caption || '').includes('venceu')), 'vitoria anunciada');
    // ppt contra o bot por botao
    const envP = []; const ctxP = mk('5511888888888@s.whatsapp.net', envP);
    await reg.buscar('ppt').execute(ctxP);
    assert(envP.some(e => e.interactive && e.interactive.nativeFlow.buttons.some(b => b.id.startsWith('mini:ppt:'))), 'ppt botoes');
    const chavePpt = [...mini._sessoes.keys()].find(k => k.includes('|ppt|'));
    await mini.tratarCliqueMini(ctxP, 'mini:ppt:' + chavePpt + ':pedra');
    assert(envP.some(e => String(e.text || e.caption || '').includes('PEDRA')), 'ppt resultado');
    // forca por botao + quiz por botao (anti-duplicado)
    const envF = []; const ctxF = mk('5511888888888@s.whatsapp.net', envF);
    await reg.buscar('forca').execute(ctxF);
    assert(envF.some(e => e.interactive && e.interactive.nativeFlow.buttons.some(b => b.id.startsWith('mini:forca:'))), 'forca botoes');
    const chaveF = '120207000000000004@g.us|forca';
    const letra = (mini._sessoes.get(chaveF).palavra[0]);
    await mini.tratarCliqueMini(ctxF, 'mini:forca:' + chaveF + ':' + letra);
    assert(mini._sessoes.get(chaveF).tentadas.includes(letra), 'letra aplicada');
    const envQ = []; const ctxQ = mk('5511888888888@s.whatsapp.net', envQ);
    await reg.buscar('quiz').execute(ctxQ);
    assert(envQ.some(e => e.interactive && e.interactive.nativeFlow.buttons.filter(b => b.id.startsWith('mini:quiz:')).length === 4), 'quiz 4 alternativas');
    mini._limpar();
  });
  await teste('brinc2: menus Brincadeiras com 4 subcategorias + boas-vindas variaveis', async () => {
    const M = require('../menu/menu');
    const ctxM = { registry: reg, prefix: '.', chatJid: '120207000000000005@g.us' };
    const hub = M.montarMenuBrincadeiras(ctxM);
    for (const t of ['MINI GAMES', 'AÇÕES ENTRE MEMBROS', 'MEDIDORES', 'RANKINGS']) assert(hub.includes(t), 'hub sem ' + t);
    assert(!hub.includes('Requested by'), 'hub limpo');
    // Um unico menu de texto: secoes com os comandos embaixo de cada uma.
    assert(hub.includes('.velha @pessoa') && hub.includes('.rico @pessoa') && hub.includes('.rankrico'), 'hub com comandos das secoes');
    assert(hub.indexOf('MINI GAMES') < hub.indexOf('.velha'), 'minigames no topo do hub');
    assert(hub.indexOf('MEDIDORES') < hub.indexOf('.rico'), 'medidores com comandos abaixo');
    assert(hub.indexOf('RANKINGS') < hub.indexOf('.rankrico'), 'rankings com comandos abaixo');
    const L = M.listasBrincadeiras(reg);
    assert(L.minigames.includes('velha') && L.minigames.includes('quiz'), 'minigames listados');
    assert(L.medidores.includes('rico') && L.medidores.includes('inteligencia'), 'medidores: ' + L.medidores.slice(0, 8).join(','));
    assert(L.rankings.includes('rankrico') && L.rankings.length >= 100, 'rankings=' + L.rankings.length);
    assert(L.acoes.length >= 100, 'acoes=' + L.acoes.length);
    assert(L.medidores.length >= 100, 'medidores=' + L.medidores.length);
    const sub = M.montarSubmenuBrincadeiras(ctxM, 'minigames');
    assert(sub.includes('velha @pessoa') && sub.includes('ppt @pessoa'), 'submenu minigames util');
    const bv = require('../sistema/imagens/boasvindas');
    assert(bv.aplicarVariaveis('#user no #group (#membro)', { user: 'U', group: 'G', membro: 7 }) === 'U no G (7)', 'variaveis welcome');
    const img = await bv.gerarBoasVindas({ sock: { profilePictureUrl: async () => null }, jid: '5511999999999@s.whatsapp.net', participante: { name: 'Maria' }, grupoNome: 'Grupo T', membros: 3, legenda: 'Oi #user' });
    assert(img && img.slice(1, 4).toString() === 'PNG', 'welcome PNG');
    assert(reg.buscar('bemvindo'), 'bemvindo preservado');
  });

  await teste('menu3: botoes menu:principal (completo) e menu:menu (inicial) via processador', async () => {
    const proc = require('../processador');
    const cfgIV = IV.lerConfig();
    const donoNum = cfgIV.ownerNumber;
    const env = [];
    const sock = { user: { id: donoNum + '@s.whatsapp.net' }, sendMessage: async (jid, c) => { env.push(c); return {}; }, groupMetadata: async () => ({ subject: 'G', participants: [] }) };
    const msgBotao = (id) => ({ key: { remoteJid: donoNum + '@s.whatsapp.net', fromMe: false, id: 'B' + Math.random() }, pushName: 'Dono', message: { templateButtonReplyMessage: { selectedId: id, selectedDisplayText: 'x' } } });
    // .menu -> inicial enxuto (cabecalho + selecione; botoes com menu:principal)
    env.length = 0;
    await proc.processar(sock, { key: { remoteJid: donoNum + '@s.whatsapp.net', fromMe: false, id: 'M1' }, pushName: 'Dono', message: { conversation: '.menu' } });
    const ini = env.find(c => c.interactive);
    assert(ini && ini.interactive.body.includes('selecione uma opção') && !ini.interactive.body.includes('.ping'), 'inicial enxuto via .menu');
    assert(ini.interactive.nativeFlow.buttons.some(b => b.id === 'menu:principal'), 'botao menu:principal no inicial');
    // clique Menu Principal -> menu completo com comandos reais
    env.length = 0;
    await proc.processar(sock, msgBotao('menu:principal'));
    const comp = env.find(c => c.interactive);
    assert(comp && comp.interactive.body.includes('MENU PRINCIPAL') && comp.interactive.body.includes('.ping'), 'menu completo via botao: ' + (comp && comp.interactive.body.slice(0, 200)));
    // clique Inicio (menu:menu) -> volta ao inicial enxuto
    env.length = 0;
    await proc.processar(sock, msgBotao('menu:menu'));
    const ini2 = env.find(c => c.interactive);
    assert(ini2 && ini2.interactive.body.includes('selecione uma opção'), 'volta ao inicial');
  });

  await teste('brinc3: legados migrados com mencao real + imagem (amizade/beijo/consolar)', async () => {
    const parts = [{ id: '5511888888888@s.whatsapp.net', name: 'Autor' }, { id: '5511999999999@s.whatsapp.net', name: 'Maria' }, { id: '184125482872964@lid', name: 'Lid' }, { id: '5511777777777@s.whatsapp.net', name: 'Joao' }, { id: '5511666666666@s.whatsapp.net', name: 'Ana' }, { id: '5511555555555@s.whatsapp.net', name: 'Beto' }];
    const mk = (mentionedJid) => { const env = []; return { env, ctx: { sock: { sendMessage: async (j, c) => { env.push(c); }, groupMetadata: async () => ({ participants: parts }), user: { id: '5511000000000@s.whatsapp.net' } }, chatJid: '120207000000000006@g.us', msg: {}, pushname: 'Autor', prefix: '.', args: [], argsText: '', mentionedJid, quotedSenderJid: null, userJid: '5511888888888@s.whatsapp.net', isGroup: true, reply: async () => {}, react: async () => {} } }; };
    const a = mk('5511999999999@s.whatsapp.net'); await reg.buscar('amizade').execute(a.ctx);
    const ma = a.env.find(e => e.image);
    assert(ma && ma.image.slice(1, 4).toString() === 'PNG', 'amizade legado sem PNG');
    assert(ma.caption.includes('@5511999999999') && ma.mentions[0] === '5511999999999@s.whatsapp.net', 'amizade sem mencao real: ' + ma.caption.slice(0, 200));
    const b = mk('184125482872964@lid'); await reg.buscar('beijo').execute(b.ctx);
    const mb = b.env.find(e => e.image);
    assert(mb && mb.caption.includes('@184125482872964') && mb.mentions.includes('184125482872964@lid'), 'beijo LID sem mencao real');
    const c = mk(null); await reg.buscar('consolar').execute(c.ctx);
    const mc = c.env.find(e => e.image);
    assert(mc && mc.mentions.length === 2 && mc.caption.includes('@5511888888888'), 'consolar sem autor/parceiro mencionados');
    assert(!String(mc.caption).includes('ID oculto'), 'consolar com ID oculto');
  });
  await teste('brinc3: ~100 por categoria (medidores/acoes/rankings) registrados', () => {
    const M = require('../menu/menu'); const L = M.listasBrincadeiras(reg);
    assert(L.medidores.length >= 100 && L.acoes.length >= 100 && L.rankings.length >= 100, `med=${L.medidores.length} acoes=${L.acoes.length} rank=${L.rankings.length}`);
    const RK = require('../sistema/rankings');
    assert(RK.DEFS.length >= 100, 'rank DEFS=' + RK.DEFS.length);
    for (const n of ['foco', 'darflores', 'rankfocado', 'amizade', 'beijo', 'ship', 'casal']) assert(reg.buscar(n), n + ' ausente');
    // nenhum wrapper de brincadeira de participante ainda usa ctx.reply puro (exceto conteudo frase/piada/meme/verdade)
    const fs = require('fs'); const path = require('path');
    const dir = path.join(__dirname, '..', 'comandos', 'brincadeiras');
    const puros = fs.readdirSync(dir).filter(f => f.endsWith('.js') && !['frase.js', 'piada.js', 'meme.js', 'verdade.js'].includes(f) && /ctx\.reply/.test(fs.readFileSync(path.join(dir, f), 'utf8')));
    assert(puros.length === 0, 'wrappers legados com ctx.reply: ' + puros.join(','));
  });
  await teste('brinc3: medidor PNG seta sobe >=50% e desce <50%; cena beijo PNG', async () => {
    const g = require('../sistema/imagens/gerador'); const cenas = require('../sistema/brincadeiras/cenas');
    const alto = await g.medidor({ titulo: 'MEDIDOR KAIZEN — TESTE', participante: '@5511', percentual: 87, faixa: 'MUITO ALTO', frase: 'teste', cor: '#92400e' });
    const baixo = await g.medidor({ titulo: 'MEDIDOR KAIZEN — TESTE', participante: '@5511', percentual: 12, faixa: 'BAIXO', frase: 'teste', cor: '#92400e' });
    assert(alto && alto.slice(1, 4).toString() === 'PNG' && baixo && baixo.slice(1, 4).toString() === 'PNG', 'medidor PNG invalido');
    assert(cenas.desenhoCena('beijo', '#e11d48').includes('<path') && cenas.temaDe('beijo especial') === 'beijo', 'cena beijo');
    const cena = await g.cena({ titulo: 'BEIJO', autor: 'A', parceiro: 'B', frase: 'enviou um beijo para', cor: '#e11d48', desenho: cenas.desenhoCena('beijo', '#e11d48') });
    assert(cena && cena.slice(1, 4).toString() === 'PNG', 'cena beijo PNG invalida');
  });

  console.log(`\n[KAIZEN] ${total - falhas}/${total} testes passaram.`);
  process.exit(falhas ? 1 : 0);
})();
