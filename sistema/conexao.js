'use strict';
/**
 * Conexão Kaizen Bot — EXCLUSIVAMENTE por código de pareamento (8 caracteres).
 * Sem QR Code em nenhuma circunstância. Baileys 7.3.1 (ESM via loader).
 *
 * CAUSA RAIZ do erro "Não foi possível conectar o dispositivo" (investigação 2026-12-27):
 *  Desde 2026-07-28 o WhatsApp envia <notification type='companion_reg_refresh'>
 *  DEPOIS que o usuário digita o código. O servidor aposenta o adv secret anunciado
 *  e exige que o cliente gere um novo e refaça o material de registro antes do
 *  pair-success. O Baileys 6.7.x ignora essa notificação -> o código é gerado,
 *  o celular digita certo, mas o servidor recusa e o app mostra
 *  "Não foi possível conectar o dispositivo".
 *  Correção oficial: PR #3020 (mergeado, milestone 7.2.0) — o Baileys 7.x rotaciona
 *  o adv secret, salva as credenciais e responde à notificação.
 *  Por isso o projeto migrou de @whiskeysockets/baileys 6.7.x para ^7.3.1.
 *  Bônus: no 7.x o libsignal vem do registry npm (sem git), o que também
 *  elimina o EALLOWGIT no Pterodactyl.
 *
 * Sequência (doc oficial):
 *  1) Sessão válida (creds.me) -> conecta direto, nenhum código pedido.
 *  2) Senão: pergunta o número UMA vez (DDI+DDD, só dígitos).
 *  3) Aguarda o 1º connection.update com `qr` (sinal "socket pronto"; QR nunca exibido).
 *  4) requestPairingCode(numero) UMA vez por tentativa (trava anti-repetição).
 *  5) Código limpo em destaque. Sucesso SOMENTE com connection 'open'
 *     (isNewLogin + 515 restartRequired são esperados no meio do caminho).
 *  6) Falha/timeout -> painel [1] novo código / [2] encerrar, no mesmo processo.
 *     Novo código = novo socket com sessão de pairing limpa (nunca apagar sessão válida).
 */
const fs = require('fs');
const path = require('path');
const readline = require('readline');
const P = require('pino');
const logger = require('./logger');
const { carregarBaileys } = require('./baileys-loader');

const SESSION_DIR = path.join(__dirname, '..', 'session');
let encerrando = false;
let rlGlobal = null;
let numeroSalvo = '';

function limparNumero(s) { return String(s || '').replace(/\D/g, ''); }
function numeroValido(n) { return /^\d{10,15}$/.test(n); }
// Sessão REALMENTE vinculada: creds.registered=true (setado pelo Baileys 7
// somente apos o vinculo link_code_pairing_ref confirmado pelo WhatsApp).
// creds.me sozinho NAO prova vinculo: requestPairingCode grava me ANTES da
// confirmacao (e o boot de teste registrou me.id mesmo com rate-overlimit).
function sessaoValida(creds) {
  return Boolean(creds && creds.registered === true && creds.me && creds.me.id);
}
function hora() { return new Date().toTimeString().slice(0, 8); }
function logEtapa(titulo, detalhes = []) {
  console.log(`\n[${hora()}] [PAIRING] ${titulo}`);
  for (const d of detalhes) console.log(`           ${d}`);
  logger.gravar('INFO', `PAIRING: ${titulo}`, detalhes);
}

function perguntar(pergunta) {
  return new Promise(res => {
    try {
      if (!rlGlobal) rlGlobal = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: Boolean(process.stdin.isTTY) });
      rlGlobal.question(pergunta, ans => res(ans));
    } catch { res(''); }
  });
}
function fecharPrompt() {
  try { if (rlGlobal) { rlGlobal.close(); rlGlobal = null; } } catch {}
}

function painelFalha() {
  console.log(`
╭━━━〔 CONEXÃO WHATSAPP 〕━━━╮
┃
┃ ⚠️ Falha ao conectar!
┃
┃ [1] Solicitar novo código
┃ [2] Encerrar conexão
┃
╰━━━━━━━━━━━━━━━━━━━━━━╯
`);
}
function exibirCodigo(codigo) {
  const limpo = String(codigo || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase();
  console.log(`
『 改 善 』 K A I Z E N

╭━━━〔 CÓDIGO DE PAREAMENTO 〕━━━╮

    ${limpo}

╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯

No WhatsApp do número pareado:
  Configurações → Aparelhos conectados → Conectar um aparelho
  → Conectar com código de telefone → digite o código acima.

Aguardando confirmação do WhatsApp...
`);
  return limpo;
}

function limparSessaoPairingIncompleta() {
  try {
    const credsPath = path.join(SESSION_DIR, 'creds.json');
    if (!fs.existsSync(credsPath)) return;
    const creds = JSON.parse(fs.readFileSync(credsPath, 'utf8'));
    if (sessaoValida(creds)) return; // sessão vinculada: NUNCA apagar
    for (const f of fs.readdirSync(SESSION_DIR)) {
      if (f === '.gitkeep' || f === '.kaizen.lock') continue;
      try { fs.rmSync(path.join(SESSION_DIR, f), { recursive: true, force: true }); } catch {}
    }
    logEtapa('Sessão de pairing incompleta limpa para nova tentativa', ['Motivo: creds.json sem vínculo confirmado (registered !== true), mesmo havendo creds.me parcial.']);
  } catch (e) { logger.gravar('WARN', 'PAIRING SESSION RESET FALHOU', [e.message]); }
}

async function pedirNumeroSeNecessario(opts) {
  if (numeroSalvo && numeroValido(numeroSalvo)) return numeroSalvo;
  let bruto = opts.numero || process.env.KAIZEN_NUMBER || '';
  if (bruto && numeroValido(limparNumero(bruto))) { numeroSalvo = limparNumero(bruto); return numeroSalvo; }
  if (!process.stdin.isTTY && !bruto) {
    console.log('\n[KAIZEN] Terminal não interativo: defina KAIZEN_NUMBER=5511999999999 (DDI+DDD, só dígitos) e reinicie.\n');
    return '';
  }
  console.log('\n『 改 善 』 K A I Z E N\n\n𖦹 CONEXÃO WHATSAPP\n\nInforme o número do WhatsApp com DDI e DDD (somente dígitos).\nExemplo: 5511999999999\n');
  for (;;) {
    const ans = await perguntar('𖦹 Número: ');
    const n = limparNumero(ans);
    if (numeroValido(n)) { numeroSalvo = n; return n; }
    console.log('  Número inválido. Use DDI+DDD, somente dígitos (10 a 15 dígitos). Ex: 5511999999999');
    if (encerrando) return '';
  }
}

async function conectar(opts = {}) {
  const onConnection = opts.onConnection || (() => {});
  const onMessages = opts.onMessages || (() => {});
  fs.mkdirSync(SESSION_DIR, { recursive: true });

  const B = await carregarBaileys();
  const makeWASocket = B.makeWASocket || B.default;
  const { useMultiFileAuthState, fetchLatestBaileysVersion, DisconnectReason } = B;
  let versaoBaileys = '?';
  try { versaoBaileys = require('@whiskeysockets/baileys/package.json').version; } catch {}

  const { state, saveCreds } = await useMultiFileAuthState(SESSION_DIR);
  const jaAutenticado = sessaoValida(state.creds);

  let numero = '';
  if (!jaAutenticado) {
    numero = await pedirNumeroSeNecessario(opts);
    if (!numero) { console.log('\n[KAIZEN] Número não informado. Encerrando.\n'); process.exit(1); }
  }

  const { version, isLatest } = await fetchLatestBaileysVersion().catch(() => ({ version: [2, 3000, 1023], isLatest: false }));
  logEtapa('Inicializando socket', [
    `Baileys: ${versaoBaileys} | Node: ${process.version} | Protocolo WA: ${JSON.stringify(version)} (isLatest=${isLatest})`,
    jaAutenticado ? 'Sessão vinculada confirmada (creds.registered=true) — conectando sem novo código.' : `Sem vínculo confirmado (registered=${state.creds.registered === true}; me presente=${Boolean(state.creds.me && state.creds.me.id)}) — pareamento pelo número ${numero} (formato: somente dígitos, DDI+DDD).`
  ]);

  const sock = makeWASocket({
    version,
    logger: P({ level: 'silent' }),
    auth: state,
    printQRInTerminal: false,
    browser: B.Browsers ? B.Browsers.macOS('Kaizen Bot') : undefined,
    syncFullHistory: false,
    markOnlineOnConnect: false,
    generateHighQualityLinkPreview: false
  });
  global.__kaizenSock = sock;

  const verificado = require('./verificado');
  const origSend = sock.sendMessage.bind(sock);
  sock.sendMessage = async function (jid, content, options) {
    try {
      // Cartão "✓ Verificado" global (verificado-global on/off): ponto
      // único de injeção — texto, interactive (botões), lista, caption e
      // sticker/áudio via quoted fake. Com quoted existente, o cartão
      // vai como texto separado antes, sem apagar a citação do comando.
      if (content && typeof content === 'object' && !content.forward && !content.react && !content.delete) {
        const r = await verificado.aplicarEmEnvio(jid, content, options, sock.user?.name, async (j, c) => {
          await origSend(j, c, options);
        });
        content = r.content; options = r.options;
      }
    } catch {}
    return origSend(jid, content, options);
  };

  let codigoPedido = false;
  let autenticado = jaAutenticado;
  let falhaTratada = false;
  let abertoResolvido = false;
  let cadeiaCreds = Promise.resolve();
  let resolverAberto;
  const promessaAberto = new Promise(r => { resolverAberto = r; });
  const resolverUmaVez = (v) => { if (!abertoResolvido) { abertoResolvido = true; resolverAberto(v); } };

  async function tratarFalhaPairing(motivo) {
    if (falhaTratada || autenticado || encerrando) return;
    falhaTratada = true;
    logEtapa('FALHA no pareamento', [`Motivo: ${String(motivo || 'desconhecido').slice(0, 400)}`]);
    if (String(motivo).includes('rate-overlimit')) {
      console.log('  [KAIZEN] rate-overlimit = WhatsApp limitou pedidos de código para este número/IP.');
      console.log('  [KAIZEN] Aguarde alguns minutos sem gerar novos códigos e tente com [1].');
      console.log('  [KAIZEN] Não é erro de formato nem do bot: é limite anti-spam do servidor.');
    }
    console.log('\n『 改 善 』 K A I Z E N — O WhatsApp recusou/expirou a tentativa de pareamento.');
    painelFalha();
    if (!process.stdin.isTTY) {
      console.log('[KAIZEN] Terminal não interativo: encerrando. Reinicie com KAIZEN_NUMBER para tentar de novo.\n');
      encerrar();
      try { sock.ws?.close(); } catch {}
      resolverUmaVez(false);
      return;
    }
    const opcao = (await perguntar('Escolha [1] ou [2]: ')).trim();
    if (opcao === '1') {
      console.log('\n[KAIZEN] Solicitando novo código (sem reiniciar o processo)...\n');
      limparSessaoPairingIncompleta();
      try { sock.ws?.close(); } catch {}
      resolverUmaVez(false);
      setTimeout(() => { conectar({ ...opts, numero: numeroSalvo }).catch(e => logger.gravar('ERROR', 'RECONNECT FAILED', [e.message])); }, 800);
    } else {
      console.log('\n[KAIZEN] Encerrando conexão a pedido do usuário.\n');
      encerrar();
      try { sock.ws?.close(); } catch {}
      resolverUmaVez(false);
      setTimeout(() => process.exit(0), 400);
    }
  }

  sock.ev.on('creds.update', async (update) => {
    // Encadeia os saves: garante que todo creds.update emitido ate aqui
    // ja foi persistido antes de qualquer handler de connection.close
    // (principalmente o 515 pos-pareamento) usar as credenciais em disco.
    cadeiaCreds = cadeiaCreds.then(async () => {
      try { await saveCreds(); } catch (e) { logger.gravar('ERROR', 'SAVE CREDS FAILED', [e.message]); }
    });
    await cadeiaCreds;
    const c = (update && update.me) ? update : state.creds;
    if (c && c.me && c.me.id) {
      logEtapa('Credenciais salvas em disco', [
        `me.id: ${c.me.id} | registered=${c.registered === true ? 'true (vinculo confirmado)' : 'false (ainda NAO e prova de vinculo)'}`
      ]);
    }
  });

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr, isNewLogin } = update;
    if (isNewLogin) logEtapa('isNewLogin — WhatsApp aceitou o pareamento', ['pair-success recebido; aguardando restartRequired (515) e reconexão com as novas credenciais.']);
    if (qr && !jaAutenticado && !codigoPedido && !autenticado && !encerrando) {
      codigoPedido = true;
      logEtapa('Socket pronto (sinal interno recebido; QR nunca exibido)', [`Solicitando código UMA vez para ${numero} via requestPairingCode()...`]);
      try {
        const codigo = await sock.requestPairingCode(numero);
        const limpo = exibirCodigo(codigo);
        logEtapa('Código gerado pelo WhatsApp', [`Código (limpo): ${limpo} | Número: ${numero} | Aguardando digitação no celular (timeout 3 min)...`]);
        setTimeout(() => { if (!autenticado) tratarFalhaPairing('timeout de 3 min aguardando confirmação no celular'); }, 180000);
      } catch (e) {
        codigoPedido = false;
        await tratarFalhaPairing(e?.message || e);
      }
      return;
    }
    if (connection === 'open') {
      autenticado = true;
      logEtapa('CONECTADO — WhatsApp confirmou a autenticação', [`Usuário: ${sock.user?.name || '-'} | ID: ${sock.user?.id || '-'}`]);
      logger.gravar('SUCCESS', 'CONNECTION OPEN', [`User : ${sock.user?.name || '-'}`, 'Status : ONLINE']);
      console.log('\n『 改 善 』 K A I Z E N — Dispositivo conectado com sucesso! Bot online.\n');
      resolverUmaVez(true);
      onConnection(sock);
      return;
    }
    if (connection === 'connecting') return;
    if (connection === 'close') {
      // Espera todos os creds.update pendentes serem salvos ANTES de decidir
      // (o 515/reconexao le o disco; a ordem entre eventos do emitter nao e garantida).
      try { await cadeiaCreds; } catch {}
      const status = lastDisconnect?.error?.output?.statusCode;
      const erroMsg = lastDisconnect?.error?.message || '';
      logEtapa('Conexão fechada', [`StatusCode: ${status} (${DisconnectReason[status] || 'desconhecido'}) | Erro: ${String(erroMsg).slice(0, 250)} | autenticado=${autenticado}`]);
      if (encerrando) { resolverUmaVez(false); return; }
      if (status === DisconnectReason.restartRequired) {
        // 515 é ESPERADO após parear: reconectar IMEDIATO com as novas credenciais (sem delay/contagem).
        logEtapa('515 restartRequired (esperado pós-pareamento)', ['Reconectando imediatamente com as novas credenciais...']);
        try { await cadeiaCreds; await saveCreds(); } catch {}
        resolverUmaVez(false);
        setTimeout(() => { conectar({ ...opts, numero: numeroSalvo }).catch(e => logger.gravar('ERROR', 'RECONNECT FAILED', [e.message])); }, 300);
        return;
      }
      if (autenticado) {
        if (status === DisconnectReason.loggedOut) {
          console.log('\n[KAIZEN] Sessão encerrada pelo WhatsApp (logged out). Apague a pasta session/ e reinicie para parear novamente.\n');
          resolverUmaVez(false);
          return;
        }
        resolverUmaVez(false);
        setTimeout(() => { conectar({ ...opts, numero: numeroSalvo }).catch(e => logger.gravar('ERROR', 'RECONNECT FAILED', [e.message])); }, 3000);
        return;
      }
      await tratarFalhaPairing(`conexão fechada antes da autenticação (status ${status}: ${DisconnectReason[status] || erroMsg})`);
    }
  });

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;
    for (const msg of messages) { try { await onMessages(sock, msg); } catch (e) { logger.gravar('ERROR', 'MESSAGE HANDLER ERROR', [e.message]); } }
  });
  sock.ev.on('group-participants.update', async (ev) => {
    try { if (opts.onGroupParticipants) await opts.onGroupParticipants(sock, ev); } catch (e) { logger.gravar('ERROR', 'GROUP UPDATE ERROR', [e.message]); }
  });
  sock.ev.on('group-request.join', async (ev) => {
    try { if (opts.onGroupJoinRequest) await opts.onGroupJoinRequest(sock, ev); } catch (e) { logger.gravar('ERROR', 'JOIN REQUEST ERROR', [e.message]); }
  });
  // Revoke de terceiros chega como messages.update (stub REVOKE), nao como
  // messages.upsert — sem este listener o antidelete nunca veria a exclusao.
  sock.ev.on('messages.update', async (updates) => {
    try { if (opts.onMessageUpdate) await opts.onMessageUpdate(sock, updates); } catch (e) { logger.gravar('ERROR', 'MESSAGE UPDATE ERROR', [e.message]); }
  });

  await promessaAberto;
  return sock;
}

function encerrar() { encerrando = true; fecharPrompt(); }
module.exports = { conectar, encerrar, SESSION_DIR, limparNumero, numeroValido, sessaoValida, _internos: { exibirCodigo, painelFalha, limparSessaoPairingIncompleta } };
