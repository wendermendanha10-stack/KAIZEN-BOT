'use strict';
/**
 * CENTRALIZAÇÃO DAS INTERAÇÕES (botões/lista/cliques).
 * Antes, cada área tratava o clique do seu jeito no processador.js
 * (menu via tratarInterativo, sugestão cmd: num ramo, join: noutro,
 * addcase: noutro) — fácil divergir e reintroduzir bug. Agora:
 *  - extrairClique(msg): ÚNICA leitura de respostaBotao (template/buttons/
 *    interactive nativeFlow/list), com id normalizado;
 *  - rotearInteracao(...): ÚNICO roteador por prefixo de id:
 *      menu:<alvo>            -> menu principal/categoria (via handler)
 *      addcase:<...>          -> fluxo addcase (via handler, dono-only lá dentro)
 *      cmd:<nome>[:<args64>]  -> comando sugerido (via handler, com
 *                                revalidação completa de permissão/aluguel
 *                                e trava anti-duplicado por id da mensagem)
 *      join:<...>             -> solicitação de entrada (via handler)
 *      confirmar:/cancelar:   -> sistema de confirmações
 *      deps:instalar          -> instalar dependências (via handler, dono)
 *      mini:<jogo>:...        -> minigames por botões (velha/ppt/forca/quiz, via handler)
 *      brinc:deNovo:<cmd>       -> repetir medidor/ação/ranking (via handler)
 *    Retorna true quando o clique foi consumido (não seguir p/ comandos).
 *  - anti-duplicado: mesma mensagem de clique (msg.key.id) processada uma
 *    única vez; cliques repetidos da MESMA mensagem são ignorados. O
 *    Baileys pode reemitir o mesmo upsert — sem isso, botão de sugestão
 *    executaria o comando duas vezes.
 * Os handlers continuam no processador.js (não movemos lógica de menu/
 * addcase/join); aqui fica só extração + roteamento + dedupe, testável
 * isoladamente.
 */
const { respostaBotao } = require('./identidade-visual');
const processados = new Map(); // msgId -> timestamp (limpeza preguiçosa)
const JANELA_DEDUPE_MS = 5 * 60 * 1000;

function extrairClique(msg) {
  const c = respostaBotao(msg);
  if (!c || !c.id) return null;
  return { id: String(c.id), text: String(c.text || '') };
}
function chaveMensagem(msg) {
  const k = (msg && msg.key) || {};
  return `${k.remoteJid || ''}|${k.participant || k.participantPn || ''}|${k.id || ''}`;
}
function jaProcessada(msg) {
  const agora = Date.now();
  for (const [k, t] of processados) { if (agora - t > JANELA_DEDUPE_MS) processados.delete(k); }
  const chave = chaveMensagem(msg);
  if (!k_idValido(chave)) return false;
  if (processados.has(chave)) return true;
  processados.set(chave, agora);
  return false;
}
function k_idValido(chave) { return /\|[^|]+$/.test(chave) && !chave.endsWith('|'); }

// Decodifica args embutidos no id da sugestão: cmd:<nome>:<base64url(argsText)>
function decodificarArgsSugestao(id) {
  const partes = String(id).split(':');
  if (partes[0] !== 'cmd' || !partes[1]) return null;
  let argsText = '';
  if (partes[2]) {
    try { argsText = Buffer.from(partes[2], 'base64url').toString('utf8'); } catch { argsText = ''; }
  }
  return { nome: partes[1].toLowerCase(), argsText, args: argsText ? argsText.split(/\s+/).filter(Boolean) : [] };
}
function montarIdSugestao(nome, argsText) {
  const nomeLimpo = String(nome || '').toLowerCase().replace(/[^a-z0-9_-]/g, '');
  if (!argsText) return 'cmd:' + nomeLimpo;
  return 'cmd:' + nomeLimpo + ':' + Buffer.from(String(argsText), 'utf8').toString('base64url');
}

/**
 * Roteia um clique já extraído. `handlers` (injetados pelo processador p/
 * evitar ciclo): { onMenu, onAddcase, onCmd, onJoin, onDeps } — cada um
 * async (sock, msg, id, identidade, dono) => boolean(consumido).
 * confirmar/cancelar é resolvido aqui via sistema/confirmacoes.
 * Retorna true se consumido.
 */
async function rotearInteracao(sock, msg, clique, identidade, dono, handlers) {
  const id = String(clique.id || '');
  if (!id) return false;
  if (id.startsWith('menu:') && handlers.onMenu) return handlers.onMenu(sock, msg, id, identidade, dono);
  if (id.startsWith('addcase:') && handlers.onAddcase) return handlers.onAddcase(sock, msg, id, identidade, dono);
  if (id.startsWith('cmd:') && handlers.onCmd) return handlers.onCmd(sock, msg, id, identidade, dono);
  if (id.startsWith('join:') && handlers.onJoin) return handlers.onJoin(sock, msg, id, identidade, dono);
  if (id === 'deps:instalar' && handlers.onDeps) return handlers.onDeps(sock, msg, id, identidade, dono);
  if (id.startsWith('mini:') && handlers.onMini) return handlers.onMini(sock, msg, id, identidade, dono);
  if (id.startsWith('brinc:deNovo:') && handlers.onBrincDeNovo) return handlers.onBrincDeNovo(sock, msg, id, identidade, dono);
  if (id.startsWith('confirmar:') || id.startsWith('cancelar:') || id === 'confirmar' || id === 'cancelar') {
    const confirmacoes = require('./confirmacoes');
    return confirmacoes.responder(msg.key.remoteJid, identidade.jid, id);
  }
  return false;
}

module.exports = { extrairClique, rotearInteracao, jaProcessada, decodificarArgsSugestao, montarIdSugestao, chaveMensagem, _processados: processados };
