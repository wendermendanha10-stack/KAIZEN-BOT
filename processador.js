'use strict';
const fs = require('fs');
const path = require('path');
const registry = require('./import');
const logger = require('./sistema/logger');
const ident = require('./sistema/identidade');
const prefixSys = require('./sistema/prefix');
const permissoes = require('./sistema/permissoes');
const aluguel = require('./sistema/aluguel');
const { lerConfig, cartao } = require('./sistema/identidade-visual');
const { extrairMensagem, textoDaMensagem, mensagemCitada } = require('./sistema/midia');
const { montarMenuPrincipal, montarMenuCategoria, enviarMenuPrincipal, enviarMenuCompleto, enviarMenuCategoria, CATEGORIAS_PRINCIPAL, enviarSubmenuBrincadeiras } = require('./menu/menu');
const confirmacoes = require('./sistema/confirmacoes');
const addcaseSys = require('./sistema/addcase');
const sugestoesSys = require('./sistema/sugestoes');
const { enviarComBotoes, respostaBotao } = require('./sistema/identidade-visual');
const interacoes = require('./sistema/interacoes');
const rankAtivoSys = require('./sistema/rank-ativo');
const antideleteSys = require('./sistema/antidelete');

const antiSpamMap = new Map(); // jid|user -> timestamps
let groupNames = new Map();
const punicoesRecentes = new Map(); // chatJid|userJid|msgId -> ts (anti-duplicado)
const prefixoRespostas = new Map(); // chatJid|userJid -> ts (anti-dupe prefixo)

async function nomeGrupo(sock, jid) {
  if (!ident.ehGrupo(jid)) return 'Privado';
  if (groupNames.has(jid)) return groupNames.get(jid);
  try { const m = await sock.groupMetadata(jid); groupNames.set(jid, m.subject); return m.subject; } catch { return 'Grupo'; }
}

function verificarProtecoes(sock, msg, texto, identidade) {
  const chatJid = msg.key.remoteJid;
  if (!ident.ehGrupo(chatJid)) return false;
  const g = permissoes.grupoCfg(chatJid);
  const lower = (texto || '').toLowerCase();
  const m = msg.message || {};
  // Tipo EXATO da mídia (extrai de ephemeral/viewOnce quando aplicável).
  const tipo = (() => {
    const mm = m.ephemeralMessage?.message || m.viewOnceMessage?.message || m.viewOnceMessageV2?.message || m;
    if (mm.imageMessage) return 'imagem';
    if (mm.videoMessage) return 'video';
    if (mm.audioMessage) return 'audio';
    if (mm.stickerMessage) return 'sticker';
    if (mm.documentMessage) return 'documento';
    if (mm.contactMessage || mm.contactsArrayMessage) return 'contato';
    return null;
  })();
  // antilink
  if (g.antilink && /https?:\/\/|chat\.whatsapp\.com|wa\.me\//i.test(texto)) return 'antilink';
  if (g.antiinvite && /chat\.whatsapp\.com/i.test(texto)) return 'antiinvite';
  if (g.antipalavra) {
    const palavras = permissoes.palavrasDoGrupo(chatJid);
    if (palavras.some(p => lower.includes(p))) return 'antipalavra';
  }
  if (g.anticontato && tipo === 'contato') return 'anticontato';
  // antimidia: bloqueia SOMENTE os tipos configurados (g.antimidiaTipos).
  // Sem configuracao especifica, bloqueia midia pesada (imagem/video/audio/
  // sticker/documento) — corrigindo a omissao anterior de audio/sticker.
  // Documento tem protecao propria (antidocumento) quando ligada.
  if (g.antimidia && tipo && tipo !== 'contato') {
    const permitidos = Array.isArray(g.antimidiaTipos) && g.antimidiaTipos.length ? g.antimidiaTipos : null;
    if (!permitidos || permitidos.includes(tipo)) return 'antimidia';
  }
  if (g.antidocumento && tipo === 'documento') return 'antidocumento';
  if (g.antiflood || g.antispam) {
    const cfg = lerConfig();
    const max = (cfg.antispam && cfg.antispam.maxPor10s) || 8;
    const k = chatJid + '|' + identidade.jid;
    const agora = Date.now();
    const arr = (antiSpamMap.get(k) || []).filter(t => agora - t < 10000);
    arr.push(agora); antiSpamMap.set(k, arr);
    if (arr.length > max) return g.antiflood ? 'antiflood' : 'antispam';
  }
  return false;
}

async function punir(sock, msg, motivo) {
  const chatJid = msg.key.remoteJid;
  const identidade = ident.resolverIdentidade(msg);
  // Anti-duplicado: a mesma mensagem punida duas vezes (reemissao do
  // Baileys/upsert duplicado) conta UMA advertencia so.
  const chavePun = chatJid + '|' + (identidade.jid || '') + '|' + (msg.key.id || '');
  const agoraPun = Date.now();
  for (const [k, t] of punicoesRecentes) { if (agoraPun - t > 5 * 60 * 1000) punicoesRecentes.delete(k); }
  if (msg.key.id && punicoesRecentes.has(chavePun)) return;
  if (msg.key.id) punicoesRecentes.set(chavePun, agoraPun);
  try { await sock.sendMessage(chatJid, { delete: msg.key }); } catch {}
  const adv = permissoes.adicionarAdv(chatJid, identidade.jid, motivo);
  try {
    await sock.sendMessage(chatJid, { text: `『 改 善 』 K A I Z E N\n\n𖦹 PROTEÇÃO — ${motivo.toUpperCase()}\n\nMensagem removida. Advertência ${adv.count}/3.\n\n改善は無限。` });
  } catch {}
  if (adv.count >= 3) {
    try { await sock.groupParticipantsUpdate(chatJid, [identidade.jid], 'remove'); } catch {}
  }
}

async function processar(sock, msg) {
  if (!msg.message) return;
  if (msg.key.fromMe && !msg.message?.extendedTextMessage && !msg.message?.conversation) {
    // permite comandos do próprio número apenas via mensagens normais; evita eco de botões
  }
  const chatJid = msg.key.remoteJid;
  const identidade = ident.identificarRemetente(msg);
  const dono = permissoes.ehDono(identidade);
  const grupo = ident.ehGrupo(chatJid);
  const textoBruto = textoDaMensagem(msg);
  const texto = String(textoBruto || '').trim();
  const tipoMsg = msg.message.imageMessage ? 'Image' : msg.message.videoMessage ? 'Video' : msg.message.audioMessage ? 'Audio' : msg.message.stickerMessage ? 'Sticker' : 'Text';

  // Log de toda mensagem (sem dados sensíveis)
  logger.mensagemRecebida({ pushname: msg.pushName || '', numero: identidade.numero || (identidade.lidJid ? 'LID oculto' : '-'), grupo: grupo ? await nomeGrupo(sock, chatJid) : 'Privado', tipo: tipoMsg });

  // ---- RANKATIVO + ANTIDELETE (antes de comandos/botões) ----
  // Revogacao (protocolMessage REVOKE): o antidelete decide republicar ou
  // respeitar a moderacao; nunca conta como atividade.
  if (msg.message?.protocolMessage?.type === 'REVOKE') {
    await antideleteSys.tratarRevogacao(sock, msg).catch(() => {});
    return;
  }
  // Atividade valida do grupo (ignora fromMe/eventos/duplicadas la dentro).
  rankAtivoSys.registrarMensagem(msg, identidade);
  // Cache do antidelete (somente grupos com a protecao ligada).
  // AGUARDADO de proposito: guardar() baixa a midia (<=2MB) antes de gravar;
  // sem await, um REVOKE imediato chegaria antes do cache e nada seria
  // recuperado. O custo e limitado (so grupos com antidelete ON).
  await antideleteSys.guardar(sock, msg, identidade).catch(() => {});

  // ---- AUTO-RESPOSTA DE PREFIXO (leve, sem prefixo de comando) ----
  // "prefixo", "prefixos", "qual prefixo", "prefix" (texto puro, sem
  // matchPrefix) -> prefixos REAIS configurados + botao para o menu.
  // Anti-dupe por usuario/chat (30s) e nunca em mensagens de comando.
  if (!msg.key.fromMe && texto && !prefixSys.matchPrefix(texto)) {
    const norm = texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[?!.\s]+$/g, '').trim();
    if (['prefixo', 'prefixos', 'qual prefixo', 'quais prefixos', 'qual e o prefixo', 'prefix'].includes(norm)) {
      const chavePre = chatJid + '|' + (identidade.jid || '');
      const agoraPre = Date.now();
      if (!(prefixoRespostas.get(chavePre) > agoraPre - 30000)) {
        prefixoRespostas.set(chavePre, agoraPre);
        const lista = prefixSys.listar();
        const corpo = `Olá! Me chamo Kaizen.\n\n⚙️ Prefixos aceitos:\n${lista.join('\n')}\n\nSelecione uma opção abaixo.`;
        const { enviarComBotoes: envB } = require('./sistema/identidade-visual');
        const okPre = await envB(sock, chatJid, corpo, [{ id: 'menu:menu', text: '📋 IR PARA O MENU' }], { imagem: false }).catch(() => false);
        if (!okPre) { try { await sock.sendMessage(chatJid, { text: corpo }); } catch {} }
      }
      return;
    }
  }

  // Botões/lista (menu/addcase/cmd:/join/confirmar/deps): roteamento
  // CENTRALIZADO em sistema/interacoes.js — extração única do clique,
  // roteamento por prefixo e trava anti-duplicado por id da mensagem
  // (clique reemitido pelo Baileys não executa o comando duas vezes).
  const clique = interacoes.extrairClique(msg);
  if (clique && clique.id && clique.id !== texto && !interacoes.jaProcessada(msg)) {
    // Lista do unban: unban:<jid> -> confirma e desbane (revalidando admin).
    if (clique.id.startsWith('unban:')) {
      const alvoUnban = clique.id.slice('unban:'.length);
      const ehAdmU = dono || await permissoes.ehAdmin(sock, chatJid, identidade).catch(() => false);
      if (!ehAdmU) {
        try { await sock.sendMessage(chatJid, { text: cartao('ACCESS DENIED', ['𖦹 Você precisa ser administrador do grupo.']) }); } catch {}
        return;
      }
      const metaU = await sock.groupMetadata(chatJid).catch(() => null);
      const rotU = ident.rotuloUsuario(alvoUnban, ident.encontrarParticipante(metaU, alvoUnban));
      const idAcaoU = 'unban:' + alvoUnban + ':' + Date.now();
      const confU = await confirmacoes.confirmar(sock, chatJid, identidade.jid, 'DESBANIR', `🔓 DESBANIR\n\nDeseja remover o banimento de ${rotU}?\nSelecione uma opção abaixo.`, idAcaoU, 60000);
      if (!confU) {
        try { await sock.sendMessage(chatJid, { text: cartao('UNBAN CANCELADO', ['Operação cancelada. O banimento continua ativo.']) }); } catch {}
        return;
      }
      const ehAdmU2 = dono || await permissoes.ehAdmin(sock, chatJid, identidade).catch(() => false);
      if (!ehAdmU2) {
        try { await sock.sendMessage(chatJid, { text: cartao('ACCESS DENIED', ['𖦹 Permissão revogada. Unban não executado.']) }); } catch {}
        return;
      }
      const regU = permissoes.removerBanimento(chatJid, alvoUnban, { por: identidade.jid });
      if (regU) {
        permissoes.removerBlacklistDoBanimento(chatJid, alvoUnban);
        try { await sock.sendMessage(chatJid, { text: cartao('UNBAN DONE', [`𖦹 ${rotU} desbanido deste grupo.`, '𖦹 O registro histórico foi preservado.']) }); } catch {}
      } else {
        try { await sock.sendMessage(chatJid, { text: cartao('UNBAN', ['Este usuário não possui banimento registrado neste grupo.']) }); } catch {}
      }
      return;
    }
    const consumido = await interacoes.rotearInteracao(sock, msg, clique, identidade, dono, {
      onMenu: (s, m, id, ident, dn) => tratarInterativo(s, m, id, ident, dn),
      onAddcase: (s, m, id, ident, dn) => tratarInterativo(s, m, id, ident, dn),
      onDeps: (s, m, id, ident, dn) => tratarInterativo(s, m, id, ident, dn),
      onMini: async (s, m, id, ident2, dn) => {
        // Minigames por botoes (velha/ppt/forca/quiz): sessao + TTL no motor.
        const mini = require('./sistema/brincadeiras/minigames');
        const jidSeguro = (v) => (addcaseSys.jidValido(v) ? addcaseSys.decodificarJidSeguro(v).jid : null);
        const userJidSeguro = jidSeguro(ident2.jid) || jidSeguro(ident2.pnJid) || jidSeguro(ident2.lidJid);
        const ctxMini = {
          sock: s, msg: m, chatJid, userJid: userJidSeguro, identidade: ident2, dono: dn,
          isGroup: grupo, prefix: prefixSys.listar()[0] || '.', pushname: m.pushName || '',
          reply: async (text) => s.sendMessage(chatJid, { text: String(text) })
        };
        return mini.tratarCliqueMini(ctxMini, id);
      },
      onBrincDeNovo: async (s, m, id, ident2, dn) => {
        // "De novo" de medidor/acao/ranking: reexecuta o comando real,
        // revalidando permissao/aluguel/ownerOnly no caminho padrao.
        const nome = String(id).slice('brinc:deNovo:'.length).toLowerCase();
        const defNovo = registry.buscar(nome);
        if (!defNovo) return false;
        await executarComando(s, m, { nomeCmd: defNovo.name, args: [], argsText: '', prefixo: prefixSys.listar()[0] || '.', identidade: ident2, dono: dn, grupo, chatJid, def: defNovo });
        return true;
      },
      onJoin: async (s, m, id, ident, dn) => { await tratarCliqueJoin(s, m, id, ident, dn); return true; },
      onCmd: async (s, m, id, ident, dn) => {
        const dec = interacoes.decodificarArgsSugestao(id);
        if (!dec) return false;
        const defSugerido = registry.buscar(dec.nome);
        if (!defSugerido) return false;
        await executarComando(s, m, { nomeCmd: defSugerido.name, args: dec.args, argsText: dec.argsText, prefixo: prefixSys.listar()[0] || '.', identidade: ident, dono: dn, grupo, chatJid, def: defSugerido });
        return true;
      }
    });
    if (consumido) return;
  }
  if (texto.startsWith('menu:') || texto.startsWith('addcase:') || texto.startsWith('confirmar:') || texto.startsWith('cancelar:') || texto === 'confirmar' || texto === 'cancelar') {
    if (await tratarInterativo(sock, msg, texto, identidade, dono)) return;
  }

  // Fluxo addcase interativo (etapas por texto)
  // Sessões vivem em sistema/addcase.js (token + expiração); dono revalidado aqui.
  if (dono && addcaseSys.obterSessao(identidade)) {
    if (await tratarFluxoAddcase(sock, msg, texto, identidade)) return;
  }

  // Resposta a confirmação pendente
  if (confirmacoes.responder(chatJid, identidade.jid, texto)) return;

  // Mudo / blacklist (exceto dono)
  if (grupo && !dono) {
    const g = permissoes.grupoCfg(chatJid);
    if (g.muted && (g.muted[identidade.jid] || g.muted[identidade.pnJid])) { try { await sock.sendMessage(chatJid, { delete: msg.key }); } catch {} return; }
    if (permissoes.naBlacklist(identidade)) { try { await sock.sendMessage(chatJid, { delete: msg.key }); } catch {} return; }
  }

  // Proteções (não em comandos de dono/admin)
  const matchPre = prefixSys.matchPrefix(texto);
  const ehComando = Boolean(matchPre);
  if (grupo && !dono && !ehComando) {
    // Admins do grupo tambem sao isentos das protecoes automaticas.
    const ehAdmGrupo = await permissoes.ehAdmin(sock, chatJid, identidade).catch(() => false);
    if (!ehAdmGrupo) {
      const motivo = verificarProtecoes(sock, msg, texto, identidade);
      if (motivo) { await punir(sock, msg, motivo); return; }
    }
  }

  if (!matchPre) return;
  const resto = matchPre.resto.trim();
  if (!resto) return;
  const partes = resto.split(/\s+/);
  const nomeCmd = partes[0].toLowerCase();
  const args = partes.slice(1);
  const argsText = args.join(' ');
  const def = registry.buscar(nomeCmd);
  if (!def) {
    // Menus principais tratados diretamente (menu, menuadm, menudownloads...)
    const mapaMenu = { menu: null, menuprincipal: '__completo__', menuadm: 'admin', menudownloads: 'downloads', menufigurinhas: 'figurinhas', menujogos: 'jogos', menubrincadeiras: 'brincadeiras', menuferramentas: 'ferramentas', menuutils: 'utils' };
    if (nomeCmd in mapaMenu) {
      const ctxBase = { registry, pushname: msg.pushName || '', prefix: matchPre.prefix, groupName: grupo ? await nomeGrupo(sock, chatJid) : 'Privado', chatJid };
      if (!mapaMenu[nomeCmd]) await enviarMenuPrincipal(sock, ctxBase);
      else if (mapaMenu[nomeCmd] === '__completo__') await enviarMenuCompleto(sock, ctxBase);
      else if (nomeCmd === 'menubrincadeiras') {
        // ".brincadeiras minigames|acoes|medidores|rankings" abre o submenu.
        const sub = (args[0] || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const subsOk = ['minigames', 'minigame', 'acoes', 'acao', 'medidores', 'medidor', 'rankings', 'ranking'];
        if (subsOk.includes(sub)) await enviarSubmenuBrincadeiras(sock, ctxBase, sub.replace(/s$/, '').replace('minigame', 'minigames').replace('acao', 'acoes').replace('medidor', 'medidores').replace('ranking', 'rankings'));
        else await enviarMenuCategoria(sock, ctxBase, mapaMenu[nomeCmd]);
      }
      else await enviarMenuCategoria(sock, ctxBase, mapaMenu[nomeCmd]);
      logger.comandoProcessado(nomeCmd, true);
      return;
    }
    if (nomeCmd === 'brincadeiras') {
      const ctxBase = { registry, pushname: msg.pushName || '', prefix: matchPre.prefix, groupName: grupo ? await nomeGrupo(sock, chatJid) : 'Privado', chatJid };
      const sub = (args[0] || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const mapaSub = { minigames: 'minigames', minigame: 'minigames', acoes: 'acoes', acao: 'acoes', medidores: 'medidores', medidor: 'medidores', rankings: 'rankings', ranking: 'rankings' };
      if (mapaSub[sub]) await enviarSubmenuBrincadeiras(sock, ctxBase, mapaSub[sub]);
      else await enviarMenuCategoria(sock, ctxBase, 'brincadeiras');
      logger.comandoProcessado(nomeCmd, true);
      return;
    }
    // Comando inexistente: erro simples + sugestoes reais (botoes cmd:<nome>).
    await responderInexistente(sock, msg, nomeCmd, matchPre.prefix, argsText);
    return;
  }

  logger.comandoIdentificado(nomeCmd, argsText);

  const cfg = lerConfig();
  // Aluguel: bloqueia comandos comuns em grupos sem aluguel (exceto dono/admin sistemas de aluguel)
  const comandosLivres = ['alugar', 'renovaluguel', 'renovar', 'addtempo', 'delaluguel', 'alugados', 'meualuguel', 'veraluguel', 'tempoaluguel'];
  if (grupo && cfg.aluguelObrigatorio && !(cfg.aluguelGruposIgnorados || []).includes(chatJid)) {
    if (!comandosLivres.includes(nomeCmd) && !def.ownerOnly) {
      if (!aluguel.ativo(chatJid)) {
        const adm = await permissoes.ehAdmin(sock, chatJid, identidade).catch(() => false);
        if (!adm) {
          await sock.sendMessage(chatJid, { text: cartao('ALUGUEL NECESSÁRIO', ['Este grupo não possui aluguel ativo.', 'Fale com o proprietário: ' + cfg.creator]) });
          return;
        }
      }
    }
  }

  // Permissões
  const quoted = mensagemCitada(msg);
  const ctxInfo = extrairMensagem(msg).extendedTextMessage?.contextInfo;
  const mentioned = ctxInfo?.mentionedJid || [];
  // ---- Correção jidDecode (origem) ----
  // O erro "Cannot destructure property 'user' of 'jidDecode(...)' as it is
  // undefined" vinha de comandos (incl. addcase) recebendo JIDs null/undefined
  // nos aliases esperados (ctx.jid/sender/remoteJid) e repassando-os ao
  // sock.sendMessage/groupParticipantsUpdate, onde o Baileys 7 desestrutura
  // jidDecode(jid) sem guarda. Aqui garantimos: todo JID do ctx é string
  // válida (validada por decodificarJidSeguro) ou null explícito — nunca
  // undefined — e os aliases legados apontam para o mesmo valor validado.
  const jidSeguro = (v) => (addcaseSys.jidValido(v) ? addcaseSys.decodificarJidSeguro(v).jid : null);
  const userJidSeguro = jidSeguro(identidade.jid) || jidSeguro(identidade.pnJid) || jidSeguro(identidade.lidJid);
  const quotedSenderSeguro = jidSeguro(ctxInfo?.participant) || jidSeguro(quoted ? quoted.key.participant : null);
  const mentionedSeguros = mentioned.map(jidSeguro).filter(Boolean);
  const ctx = {
    sock, msg, chatJid, userJid: userJidSeguro, pnJid: jidSeguro(identidade.pnJid), lidJid: jidSeguro(identidade.lidJid),
    // Aliases legados (comandos antigos/addcase esperam estes nomes):
    jid: userJidSeguro, sender: userJidSeguro, senderJid: userJidSeguro, remoteJid: jidSeguro(chatJid),
    from: jidSeguro(chatJid), chat: jidSeguro(chatJid),
    participant: userJidSeguro, participantJid: userJidSeguro,
    // Decodificação segura p/ o comando nunca desestruturar undefined:
    decodificarJid: (j) => addcaseSys.decodificarJidSeguro(j),
    identidade, pushname: msg.pushName || '', isGroup: grupo, dono, prefix: matchPre.prefix,
    args, argsText, command: nomeCmd, def,
    registry, quotedMsg: quoted,
    quotedSenderJid: quotedSenderSeguro,
    mentionedJid: mentionedSeguros[0] || null,
    mentionedJids: mentionedSeguros,
    groupName: grupo ? await nomeGrupo(sock, chatJid) : 'Privado',
    reply: async (text, opts = {}) => sock.sendMessage(chatJid, { text: String(text) }, opts),
    react: async (emoji) => { try { await sock.sendMessage(chatJid, { react: { text: emoji, key: msg.key } }); } catch {} }
  };

  if (def.ownerOnly && !dono) {
    await ctx.reply(cartao('ACCESS DENIED', ['𖦹 Comando exclusivo do proprietário.']));
    logger.comandoProcessado(nomeCmd, false, 'ownerOnly');
    return;
  }
  if (def.adminOnly) {
    if (!grupo) { await ctx.reply(cartao('ADMIN ONLY', ['Este comando só funciona em grupos.'])); return; }
    const ehAdm = dono || await permissoes.ehAdmin(sock, chatJid, identidade);
    if (!ehAdm) { await ctx.reply(cartao('ACCESS DENIED', ['𖦹 Você precisa ser administrador do grupo.'])); return; }
    const botAdm = await permissoes.ehAdminBot(sock, chatJid);
    if (!botAdm && ['kick','promover','rebaixar','fechar','abrir','nomegp','descgp','fotogp','linkgp','resetlink'].includes(nomeCmd)) {
      // continua tentando; Baileys retornará erro tratado no comando
    }
  }
  if (def.groupOnly && !grupo) { await ctx.reply(cartao('GROUP ONLY', ['Este comando só funciona em grupos.'])); return; }

  await reagirInicio(ctx, nomeCmd, def);
  try {
    await def.execute(ctx);
    await reagirFim(ctx, nomeCmd, def, true);
    logger.comandoProcessado(nomeCmd, true);
  } catch (e) {
    await reagirFim(ctx, nomeCmd, def, false);
    logger.comandoProcessado(nomeCmd, false, e.message);
    try { await ctx.reply(cartao('ERROR', [String(e.message || e).slice(0, 400)])); } catch {}
  }
}

// ---- Comando inexistente: sugestoes reais com botoes (super prompt §5) ----
async function responderInexistente(sock, msg, nomeCmd, prefixo, argsTextOriginal = '') {
  const chatJid = msg.key.remoteJid;
  // Pool = defs do registry (nome + aliases registrados, mapeados ao dono).
  const sug = sugestoesSys.sugerir(nomeCmd, registry.todos(), 3);
  const base = `❌ O comando ${nomeCmd} não existe!`;
  if (!sug.length) {
    try { await sock.sendMessage(chatJid, { text: base }, { quoted: msg }); } catch {}
    return;
  }
  const texto = base + '\n\nVocê quis dizer algum destes comandos?';
  // Botão executa o comando sugerido preservando os argumentos originais
  // (ex.: ".plau lua" -> botão .play com args "lua") e revalidando
  // permissão/aluguel/ownerOnly no clique (executarComando).
  const botoes = sug.map(n => ({ id: interacoes.montarIdSugestao(n, argsTextOriginal), text: ('⚡ ' + prefixo + n).slice(0, 20) }));
  const ok = await enviarComBotoes(sock, chatJid, texto, botoes, { imagem: false });
  if (!ok) {
    try { await sock.sendMessage(chatJid, { text: texto + '\n\n' + sug.map(n => `𖦹 ${prefixo}${n}`).join('\n') }, { quoted: msg }); } catch {}
  }
}
// Executa comando a partir de botao de sugestao, reaproveitando TODA a validacao.
async function executarComando(sock, msg, o) {
  const { nomeCmd, args, argsText, prefixo, identidade, dono, grupo, chatJid, def } = o;
  const cfg = lerConfig();
  if (grupo && cfg.aluguelObrigatorio && !(cfg.aluguelGruposIgnorados || []).includes(chatJid) && !def.ownerOnly) {
    if (!aluguel.ativo(chatJid) && !(dono || await permissoes.ehAdmin(sock, chatJid, identidade).catch(() => false))) {
      try { await sock.sendMessage(chatJid, { text: cartao('ALUGUEL NECESSÁRIO', ['Este grupo não possui aluguel ativo.', 'Fale com o proprietário: ' + cfg.creator]) }); } catch {}
      return;
    }
  }
  const quoted = mensagemCitada(msg);
  const ctxInfo = extrairMensagem(msg).extendedTextMessage?.contextInfo;
  const mentioned = ctxInfo?.mentionedJid || [];
  // Mesmo contexto blindado do caminho principal (correção jidDecode).
  const jidSeguro = (v) => (addcaseSys.jidValido(v) ? addcaseSys.decodificarJidSeguro(v).jid : null);
  const userJidSeguro = jidSeguro(identidade.jid) || jidSeguro(identidade.pnJid) || jidSeguro(identidade.lidJid);
  const quotedSenderSeguro = jidSeguro(ctxInfo?.participant) || jidSeguro(quoted ? quoted.key.participant : null);
  const mentionedSeguros = mentioned.map(jidSeguro).filter(Boolean);
  const ctx = {
    sock, msg, chatJid, userJid: userJidSeguro, pnJid: jidSeguro(identidade.pnJid), lidJid: jidSeguro(identidade.lidJid),
    jid: userJidSeguro, sender: userJidSeguro, senderJid: userJidSeguro, remoteJid: jidSeguro(chatJid),
    from: jidSeguro(chatJid), chat: jidSeguro(chatJid),
    participant: userJidSeguro, participantJid: userJidSeguro,
    decodificarJid: (j) => addcaseSys.decodificarJidSeguro(j),
    identidade, pushname: msg.pushName || '', isGroup: grupo, dono, prefix: prefixo,
    args: args || [], argsText: argsText || '', command: nomeCmd, def,
    registry, quotedMsg: quoted,
    quotedSenderJid: quotedSenderSeguro,
    mentionedJid: mentionedSeguros[0] || null, mentionedJids: mentionedSeguros,
    groupName: grupo ? await nomeGrupo(sock, chatJid) : 'Privado',
    reply: async (text, opts = {}) => sock.sendMessage(chatJid, { text: String(text) }, opts),
    react: async (emoji) => { try { await sock.sendMessage(chatJid, { react: { text: emoji, key: msg.key } }); } catch {} }
  };
  if (def.ownerOnly && !dono) { await ctx.reply(cartao('ACCESS DENIED', ['𖦹 Comando exclusivo do proprietário.'])); return; }
  if (def.adminOnly) {
    if (!grupo) { await ctx.reply(cartao('ADMIN ONLY', ['Este comando só funciona em grupos.'])); return; }
    if (!(dono || await permissoes.ehAdmin(sock, chatJid, identidade))) { await ctx.reply(cartao('ACCESS DENIED', ['𖦹 Você precisa ser administrador do grupo.'])); return; }
  }
  if (def.groupOnly && !grupo) { await ctx.reply(cartao('GROUP ONLY', ['Este comando só funciona em grupos.'])); return; }
  await reagirInicio(ctx, nomeCmd, def);
  try { await def.execute(ctx); await reagirFim(ctx, nomeCmd, def, true); logger.comandoProcessado(nomeCmd, true); }
  catch (e) { await reagirFim(ctx, nomeCmd, def, false); logger.comandoProcessado(nomeCmd, false, e.message); try { await ctx.reply(cartao('ERROR', [String(e.message || e).slice(0, 400)])); } catch {} }
}
// ---- Reacoes contextuais (super prompt §13): nunca interrompem o comando ----
function categoriaReacao(def, nomeCmd) {
  const cat = (def && def.category) || '';
  if (cat === 'figurinhas') return 'figurinhas';
  if (cat === 'downloads') return nomeCmd.startsWith('play') ? 'play' : 'downloads';
  if (cat === 'admin') return 'admin';
  if (cat === 'brincadeiras' || cat === 'jogos') return 'brincadeiras';
  return null;
}
async function reagirInicio(ctx, nomeCmd, def) {
  try {
    const c = categoriaReacao(def, nomeCmd);
    if (nomeCmd === 'menu' || nomeCmd.startsWith('menu')) { await ctx.react('🫡'); return; }
    if (c === 'figurinhas') await ctx.react('⏳');
    else if (c === 'play') await ctx.react('🔎');
    else if (c === 'downloads') await ctx.react('⏳');
  } catch {}
}
async function reagirFim(ctx, nomeCmd, def, sucessoFlag) {
  try {
    const c = categoriaReacao(def, nomeCmd);
    if (!sucessoFlag) {
      if (c === 'figurinhas' || c === 'downloads' || c === 'play') await ctx.react('❌');
      return;
    }
    if (c === 'figurinhas') await ctx.react('✅');
    else if (c === 'play') await ctx.react('🎵');
    else if (c === 'downloads') await ctx.react('✅');
  } catch {}
}
// ---- Clique em botao de solicitacao de entrada (join:<grupo>:<acao>:<solicitante>) ----
const joinResolvidas = new Set();
async function tratarCliqueJoin(sock, msg, id, identidade, dono) {
  const chatJid = msg.key.remoteJid;
  const partes = String(id).split(':');
  // Formato novo: join:<chatJid>:<approve|reject>:<solicitante> (solicitante pode conter ':')
  // Formato antigo: join:<acao>:<solicitante> (sem grupo no botao; usa o grupo atual)
  let grupoJid = null, acao = null, solicitante = null;
  if (partes[1] && partes[1].endsWith('@g.us')) { grupoJid = partes[1]; acao = partes[2]; solicitante = partes.slice(3).join(':'); }
  else { grupoJid = chatJid; acao = partes[1]; solicitante = partes.slice(2).join(':'); }
  if (!grupoJid || !solicitante || !['approve', 'reject', 'aprovar', 'recusar'].includes(acao)) return;
  const chaveJoin = grupoJid + '|' + solicitante;
  if (joinResolvidas.has(chaveJoin)) {
    try { await sock.sendMessage(chatJid, { text: cartao('SOLICITAÇÃO', ['Esta solicitação já foi resolvida.']) }); } catch {}
    return;
  }
  const ehAdm = dono || await permissoes.ehAdmin(sock, grupoJid, identidade).catch(() => false);
  if (!ehAdm) {
    try { await sock.sendMessage(chatJid, { text: cartao('ACCESS DENIED', ['𖦹 Você precisa ser administrador do grupo.']) }); } catch {}
    return;
  }
  const acaoBaileys = (acao === 'approve' || acao === 'aprovar') ? 'approve' : 'reject';
  try {
    await sock.groupRequestParticipantsUpdate(grupoJid, [solicitante], acaoBaileys);
    joinResolvidas.add(chaveJoin);
    logger.gravar('SUCCESS', 'JOIN REQUEST ' + acaoBaileys.toUpperCase(), [`Grupo: ${grupoJid}`, `Solicitante: ${solicitante}`]);
    try { await sock.sendMessage(chatJid, { text: cartao('SOLICITAÇÃO', [acaoBaileys === 'approve' ? 'Solicitação aprovada.' : 'Solicitação recusada.']) }); } catch {}
  } catch (e) {
    logger.gravar('ERROR', 'JOIN ACTION FAILED', [e.message]);
    try { await sock.sendMessage(chatJid, { text: cartao('SOLICITAÇÃO', ['Não foi possível resolver a solicitação (pode ter expirado).']) }); } catch {}
  }
}

async function tratarInterativo(sock, msg, texto, identidade, dono) {
  const chatJid = msg.key.remoteJid;
  // confirmações
  if (texto.startsWith('confirmar:') || texto.startsWith('cancelar:') || texto === 'confirmar' || texto === 'cancelar') {
    return confirmacoes.responder(chatJid, identidade.jid, texto);
  }
  if (texto.startsWith('menu:')) {
    const alvo = texto.slice(5);
    const ctxBase = { registry, pushname: msg.pushName || '', prefix: prefixSys.listar()[0] || '.', groupName: ident.ehGrupo(chatJid) ? await nomeGrupo(sock, chatJid) : 'Privado', chatJid };
    if (alvo === 'menu') { await enviarMenuPrincipal(sock, ctxBase); return true; }
    if (alvo === 'principal') { await enviarMenuCompleto(sock, ctxBase); return true; }
    if (alvo.startsWith('brinc-')) { await enviarSubmenuBrincadeiras(sock, ctxBase, alvo.slice('brinc-'.length)); return true; }
    const cat = CATEGORIAS_PRINCIPAL.find(c => c.menu === alvo);
    if (cat) { await enviarMenuCategoria(sock, ctxBase, cat.id); return true; }
    return true;
  }
  if (texto.startsWith('addcase:')) {
    if (!dono) return true;
    return tratarCliqueAddcase(sock, msg, texto, identidade);
  }
  if (texto === 'deps:instalar') {
    if (!dono) {
      try { await sock.sendMessage(chatJid, { text: cartao('ACCESS DENIED', ['𖦹 Comando exclusivo do proprietário.']) }); } catch {}
      return true;
    }
    try {
      const depCmd = registry.buscar('dependencias');
      await depCmd._instalarFaltando({ sock, chatJid, reply: async (t) => sock.sendMessage(chatJid, { text: String(t) }) });
    } catch (e) {
      try { await sock.sendMessage(chatJid, { text: cartao('ERROR', [String(e.message || e).slice(0, 300)]) }); } catch {}
    }
    return true;
  }
  return false;
}

// ---- Fluxo interativo do ADDCASE (sistema/addcase.js, sessões próprias) ----
// Menus/categorias REAIS do projeto (menu/menu.js CATEGORIAS_PRINCIPAL).
// Ids: addcase:<etapa>:<token>:<valor> — token ignora clique duplicado/atrasado.
const MENUS_ADDCASE = [
  { id: 'principal', titulo: '🚀 Menu Principal', categorias: ['admin','downloads','figurinhas','jogos','brincadeiras','ferramentas','utils','dono','outros','grupo'] },
  { id: 'admin', titulo: '🛡️ MenuAdm', categorias: ['admin'] },
  { id: 'dono', titulo: '👑 MenuDono', categorias: ['dono'] },
  { id: 'brincadeiras', titulo: '🎮 Brincadeiras', categorias: ['brincadeiras'] }
];
function menuPorId(id) { return MENUS_ADDCASE.find(m => m.id === id) || null; }
function categoriasDoMenuAddcase(menuId) {
  const m = menuPorId(menuId);
  if (!m) return [];
  // Só categorias com comandos realmente registrados (nunca inventar opção).
  return m.categorias.filter(c => registry.porCategoria(c).length > 0);
}
async function pedirCategoriaAddcase(sock, chatJid, sessao) {
  const cats = categoriasDoMenuAddcase(sessao.menu);
  const menu = menuPorId(sessao.menu);
  const texto = '『 KAIZEN SYSTEM 』\n\n📁 EM QUAL CATEGORIA DESEJA ADICIONAR?\n\n' +
    'Selecione uma categoria disponível no menu ' + (menu ? menu.titulo : sessao.menu) + '.\n\n' +
    cats.map((c, i) => '𖦹 ' + (i + 1) + '. ' + c).join('\n') +
    '\n\nResponda com o número ou toque na lista.';
  const { enviarComLista } = require('./sistema/identidade-visual');
  await enviarComLista(sock, chatJid, texto, cats.map(c => ({ id: 'addcase:categoria:' + sessao.token + ':' + c, title: c })), { tituloSecao: 'Categorias' });
}
async function pedirConfirmacaoAddcase(sock, chatJid, sessao) {
  const menu = menuPorId(sessao.menu);
  const texto = '『 KAIZEN SYSTEM 』\n\n📋 REVISÃO DO CADASTRO\n\n' +
    '𖦹 Menu: ' + (menu ? menu.titulo.replace(/^\S+\s/, '') : sessao.menu) + '\n' +
    '𖦹 Categoria: ' + sessao.categoria + '\n' +
    '𖦹 Comando: ' + sessao.nome + '\n\n' +
    'Deseja realmente adicionar este comando?';
  const { enviarComBotoes } = require('./sistema/identidade-visual');
  await enviarComBotoes(sock, chatJid, texto, [
    { id: 'addcase:confirmar:' + sessao.token, text: '✅ CONFIRMAR' },
    { id: 'addcase:cancelar:' + sessao.token, text: '❌ CANCELAR' }
  ], { imagem: false });
}
function interpretarIdAddcase(texto) {
  // addcase:menu:<token>:<valor> | addcase:categoria:<token>:<valor> |
  // addcase:confirmar:<token> | addcase:cancelar:<token> |
  // legado sem token: addcase:menu:<valor> / addcase:confirmar
  const partes = String(texto || '').split(':');
  if (partes[0] !== 'addcase' || !partes[1]) return null;
  const etapa = partes[1];
  if (etapa === 'menu' || etapa === 'categoria') {
    if (partes.length >= 4) return { etapa, token: partes[2], valor: partes.slice(3).join(':') };
    return { etapa, token: null, valor: partes.slice(2).join(':') };
  }
  if (etapa === 'confirmar' || etapa === 'cancelar') return { etapa, token: partes[2] || null, valor: null };
  return null;
}
async function tratarCliqueAddcase(sock, msg, texto, identidade) {
  const chatJid = msg.key.remoteJid;
  const sessao = addcaseSys.obterSessao(identidade);
  if (!sessao) return true; // sessão expirada/inexistente: ignora clique atrasado
  const clique = interpretarIdAddcase(texto);
  if (!clique) return true;
  if (clique.token && clique.token !== sessao.token) return true; // duplicado/atrasado de outra sessão
  if (sessao.processando) return true;
  sessao.processando = true;
  try {
    if (clique.etapa === 'menu') {
      const menu = menuPorId(clique.valor);
      if (!menu) return true;
      sessao.menu = menu.id; sessao.etapa = 'categoria'; addcaseSys.tocarSessao(sessao);
      await pedirCategoriaAddcase(sock, chatJid, sessao);
      return true;
    }
    if (clique.etapa === 'categoria') {
      if (sessao.etapa !== 'categoria') return true;
      const cats = categoriasDoMenuAddcase(sessao.menu);
      if (!cats.includes(clique.valor)) return true;
      sessao.categoria = clique.valor; sessao.etapa = 'nome'; addcaseSys.tocarSessao(sessao);
      await sock.sendMessage(chatJid, { text: '『 KAIZEN SYSTEM 』\n\n⌨️ QUAL SERÁ O NOME DO COMANDO?\n\nDigite o nome desejado na próxima mensagem.\n\nExemplo de resposta:\nzoeira' });
      return true;
    }
    if (clique.etapa === 'confirmar') {
      if (sessao.etapa !== 'confirmar') return true;
      return await finalizarAddcase(sock, msg, identidade, true);
    }
    if (clique.etapa === 'cancelar') {
      addcaseSys.removerSessao(identidade);
      await sock.sendMessage(chatJid, { text: cartao('ADDCASE CANCELLED', ['Registro cancelado. Nenhum arquivo foi alterado.']) });
      return true;
    }
    return true;
  } finally { sessao.processando = false; }
}
async function tratarFluxoAddcase(sock, msg, texto, identidade) {
  const chatJid = msg.key.remoteJid;
  const sessao = addcaseSys.obterSessao(identidade);
  if (!sessao) return false;
  if (!texto) return false;
  // Se for comando (tem prefixo), não intercepta — exceto cancelar explícito abaixo.
  if (prefixSys.matchPrefix(texto)) return false;
  const t = texto.trim();
  const tl = t.toLowerCase();
  if (tl === 'cancelar' || tl === 'cancel') {
    addcaseSys.removerSessao(identidade);
    await sock.sendMessage(chatJid, { text: cartao('ADDCASE CANCELLED', ['Registro cancelado. Nenhum arquivo foi alterado.']) });
    return true;
  }
  if (sessao.etapa === 'nome') {
    const v = addcaseSys.validarNome(t.split(/\s+/)[0], registry);
    if (!v.ok) {
      await sock.sendMessage(chatJid, { text: cartao('ADDCASE NOME INVÁLIDO', ['𖦹 Motivo: ' + v.erro, 'Digite outro nome para o comando.']) });
      return true; // continua na etapa 'nome'
    }
    sessao.nome = v.nome; sessao.etapa = 'confirmar'; addcaseSys.tocarSessao(sessao);
    await pedirConfirmacaoAddcase(sock, chatJid, sessao);
    return true;
  }
  if (sessao.etapa === 'confirmar') {
    if (tl === 'confirmar' || tl === 'confirm') return finalizarAddcase(sock, msg, identidade, true);
    await sock.sendMessage(chatJid, { text: cartao('ADDCASE', ['Responda CONFIRMAR ou CANCELAR, ou toque nos botões.']) });
    return true;
  }
  if (sessao.etapa === 'menu' || sessao.etapa === 'categoria') {
    const idx = parseInt(t, 10);
    if (sessao.etapa === 'menu') {
      const alvo = MENUS_ADDCASE[idx - 1] || MENUS_ADDCASE.find(m => m.id === tl || m.titulo.toLowerCase().includes(tl));
      if (alvo) {
        sessao.menu = alvo.id; sessao.etapa = 'categoria'; addcaseSys.tocarSessao(sessao);
        await pedirCategoriaAddcase(sock, chatJid, sessao);
        return true;
      }
    }
    if (sessao.etapa === 'categoria') {
      const cats = categoriasDoMenuAddcase(sessao.menu);
      const nome = cats[idx - 1] || cats.find(c => c === tl);
      if (nome) {
        sessao.categoria = nome; sessao.etapa = 'nome'; addcaseSys.tocarSessao(sessao);
        await sock.sendMessage(chatJid, { text: '『 KAIZEN SYSTEM 』\n\n⌨️ QUAL SERÁ O NOME DO COMANDO?\n\nDigite o nome desejado na próxima mensagem.\n\nExemplo de resposta:\nzoeira' });
        return true;
      }
    }
  }
  return false;
}
async function finalizarAddcase(sock, msg, identidade, confirmar) {
  const chatJid = msg.key.remoteJid;
  const sessao = addcaseSys.obterSessao(identidade);
  if (!sessao) return true;
  if (!confirmar) {
    addcaseSys.removerSessao(identidade);
    await sock.sendMessage(chatJid, { text: cartao('ADDCASE CANCELLED', ['Registro cancelado. Nenhum arquivo foi alterado.']) });
    return true;
  }
  // Revalida tudo no ato de confirmar (duplicado pode ter surgido depois).
  const vNome = addcaseSys.validarNome(sessao.nome, registry);
  if (!vNome.ok) {
    addcaseSys.removerSessao(identidade);
    await sock.sendMessage(chatJid, { text: cartao('ADDCASE REJECTED', ['𖦹 Motivo: ' + vNome.erro]) });
    return true;
  }
  const menu = menuPorId(sessao.menu);
  const menuTitulo = menu ? menu.titulo.replace(/^\S+\s/, '') : sessao.menu;
  const r = addcaseSys.instalar(sessao.nome, menuTitulo, sessao.categoria, sessao.codigo);
  addcaseSys.removerSessao(identidade);
  if (!r.ok) { await sock.sendMessage(chatJid, { text: cartao('ADDCASE REJECTED', ['𖦹 Motivo: ' + r.erro]) }); return true; }
  registry.carregarTudo();
  logger.gravar('SUCCESS', 'ADDCASE REGISTERED', [`Command   : ${sessao.nome}`, `Menu      : ${menuTitulo}`, `Category  : ${sessao.categoria}`]);
  await sock.sendMessage(chatJid, { text: '『 KAIZEN SYSTEM 』\n\n✅ COMANDO ADICIONADO COM SUCESSO!\n\n𖦹 Comando: ' + sessao.nome + '\n𖦹 Menu: ' + menuTitulo + '\n𖦹 Categoria: ' + sessao.categoria + '\n\nO comando já está disponível!' });
  return true;
}

// Eventos de grupo
async function onGroupParticipants(sock, ev) {
  const { id: chatJid, participants, action } = ev;
  const cfg = lerConfig();
  const g = permissoes.grupoCfg(chatJid);
  const welcomeOn = g.welcome !== false && cfg.welcome;
  const farewellOn = g.farewell !== false && cfg.farewell;
  for (const p of participants) {
    const jid = p.id || p.jid || p.lid;
    if (!jid) continue;
    if (action === 'add' || action === 'join') {
      // blacklist?
      const fakeId = { jid, pnJid: jid.endsWith('@s.whatsapp.net') ? jid : null, lidJid: jid.endsWith('@lid') ? jid : null };
      // Banido DESTE grupo (registro proprio) ou da blacklist global:
      // remove na entrada. Desbanido (ativo=false) NAO e removido.
      if (permissoes.estaBanido(chatJid, fakeId) || permissoes.naBlacklist(fakeId)) { try { await sock.groupParticipantsUpdate(chatJid, [jid], 'remove'); } catch {} continue; }
      if (welcomeOn) {
        const rotulo = ident.rotuloUsuario(jid, p);
        // Legenda do grupo (se houver) tem prioridade; senão a global.
        const legendaTpl = (g.welcomeMessage || cfg.welcomeMessage || '');
        let metaW = null;
        try { metaW = await sock.groupMetadata(chatJid).catch(() => null); } catch {}
        const membrosW = metaW && metaW.participants ? metaW.participants.length : (p && p.membros);
        const bv = require('./sistema/imagens/boasvindas');
        const txt = bv.aplicarVariaveis(legendaTpl, { user: rotulo, group: (metaW && metaW.subject) || 'Grupo', membro: membrosW != null ? membrosW : '' });
        let imgW = null;
        try { imgW = await bv.gerarBoasVindas({ sock, jid, participante: p, grupoNome: (metaW && metaW.subject) || 'Grupo', membros: membrosW, legenda: txt }); } catch {}
        try {
          if (imgW) await sock.sendMessage(chatJid, { image: imgW, caption: txt, mentions: [jid] });
          else await sock.sendMessage(chatJid, { text: txt, mentions: [jid] });
        } catch {}
      }
    }
    if (action === 'remove' || action === 'leave') {
      if (farewellOn) {
        const bv = require('./sistema/imagens/boasvindas');
        const txt = bv.aplicarVariaveis((g.farewellMessage || cfg.farewellMessage || ''), { user: ident.rotuloUsuario(jid, p), group: 'Grupo', membro: '' });
        try { await sock.sendMessage(chatJid, { text: txt, mentions: [jid] }); } catch {}
      }
    }
  }
}
async function onGroupJoinRequest(sock, ev) {
  // Baileys emite 'group-request.join' quando há solicitações (requer
  // "solicitar para entrar" ativado nas configuracoes do grupo no WhatsApp).
  try {
    const chatJid = ev.id;
    const solicitante = ev.participant || ev.participantPn || ev.jid || 'desconhecido';
    if (!chatJid || !solicitante || solicitante === 'desconhecido') return;
    if (joinResolvidas.has(chatJid + '|' + solicitante)) return; // nao processar 2x
    const meta = await sock.groupMetadata(chatJid).catch(() => null);
    const admins = (meta?.participants || []).filter(p => p.admin).map(p => p.id || p.jid || p.lid).filter(Boolean);
    const grupoNome = meta?.subject || chatJid;
    const rotuloSolicitante = ident.rotuloUsuario(solicitante, null);
    const texto = `📩 NOVA SOLICITAÇÃO DE ENTRADA\n\n👤 Usuário: ${rotuloSolicitante}\n🏠 Grupo: ${grupoNome}\n\nEste usuário deseja participar do grupo.\nSelecione uma opção:`;
    for (const adm of admins.slice(0, 5)) {
      try {
        await enviarComBotoes(sock, adm, texto, [
          { id: `join:${chatJid}:approve:${solicitante}`, text: '✅ Aceitar' },
          { id: `join:${chatJid}:reject:${solicitante}`, text: '❌ Recusar' }
        ], { imagem: false });
      } catch {}
    }
    logger.gravar('INFO', 'JOIN REQUEST', [`Grupo: ${grupoNome}`, `Solicitante: ${solicitante}`]);
  } catch (e) { logger.gravar('ERROR', 'JOIN REQUEST ERROR', [e.message]); }
}

// messages.update (Baileys 7): quando OUTRA pessoa apaga uma mensagem,
// o evento chega aqui com update.messageStubType === REVOKE e
// update.message === null (docs oficiais messaging/message-actions).
// O antidelete decide republicar (autor apagou a propria) ou respeitar
// a moderacao (admin apagou de terceiro). Sem evidencia de autoria da
// exclusao, nada e republicado nem afirmado.
async function onMessageUpdate(sock, updates) {
  const lista = Array.isArray(updates) ? updates : [updates];
  for (const item of lista) {
    try {
      const key = item && item.key;
      const update = (item && item.update) || {};
      if (!key || !key.remoteJid || !key.id) continue;
      const stub = String(update.messageStubType || '');
      if (stub !== 'REVOKE') continue;
      if (!ident.ehGrupo(key.remoteJid)) continue;
      // Sintetiza o protocolMessage REVOKE que o antidelete entende,
      // preservando quem apagou (key.participant da atualizacao).
      const sintetica = {
        key: { remoteJid: key.remoteJid, participant: key.participant || null, participantPn: key.participantPn || null, id: key.id, fromMe: Boolean(key.fromMe) },
        message: { protocolMessage: { type: 'REVOKE', key: { remoteJid: key.remoteJid, participant: key.participant || null, id: key.id } } }
      };
      await antideleteSys.tratarRevogacao(sock, sintetica).catch(() => {});
    } catch {}
  }
}

module.exports = { processar, onGroupParticipants, onGroupJoinRequest, onMessageUpdate, tratarCliqueJoin, responderInexistente, _joinResolvidas: joinResolvidas };
