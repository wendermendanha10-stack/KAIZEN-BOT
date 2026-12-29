'use strict';
/**
 * MINIGAMES (dentro de Brincadeiras) — sistema/brincadeiras/minigames.js
 * Motor único em memória (Map com TTL, sem bloquear o processamento):
 *  - velha: desafio @pessoa com Aceitar/Recusar; tabuleiro por botões
 *    1–9; só os dois jogadores jogam; vencedor/empate automáticos.
 *  - ppt: pedra/papel/tesoura contra o bot (botões) ou contra @pessoa
 *    (escolha secreta: cada um toca no seu botão; resultado só sai
 *    quando os dois escolherem).
 *  - forca: palavra por categoria, letras por botões A–Z em rodadas de
 *    até 10 botões; repetidas ignoradas; vitória/derrota automáticas.
 *  - quiz: pergunta com 4 alternativas por botões; só a 1ª resposta de
 *    cada pessoa conta (anti-duplicado); pontos no ranking existente.
 * Clique duplicado da mesma mensagem já é barrado em interacoes.js
 * (jaProcessada); aqui também guardamos quem já respondeu cada sessão.
 */
const ident = require('../identidade');
const { cartao, enviarComBotoes } = require('../identidade-visual');
const { LojaJson } = require('../database');

const TTL_MS = 5 * 60 * 1000;
const sessoes = new Map(); // chave -> sessao
let rankingLoja = null;
function ranking() {
  if (!rankingLoja) rankingLoja = new LojaJson('config/ranking.json', {});
  return rankingLoja;
}
function pontuar(jid, pts) {
  try { const R = ranking(); R.dados[jid] = (R.dados[jid] || 0) + pts; R.salvar(); } catch {}
}
function limparExpiradas() {
  const agora = Date.now();
  for (const [k, s] of sessoes) if (s.expiraEm < agora) sessoes.delete(k);
}
function novaSessao(chave, dados) {
  limparExpiradas();
  const s = { ...dados, chave, expiraEm: Date.now() + TTL_MS, respondidas: {} };
  sessoes.set(chave, s);
  return s;
}
function obter(chave) {
  limparExpiradas();
  const s = sessoes.get(chave);
  if (!s) return null;
  if (s.expiraEm < Date.now()) { sessoes.delete(chave); return null; }
  return s;
}
function encerrar(chave) { sessoes.delete(chave); }
function mesmo(a, b) { return ident.mesmoUsuario(a, b); }
function encJid(jid) { return ident.normalizarJid(jid) || ''; }
async function rotulo(ctx, jid) {
  // Texto de jogo usa a MENCAO REAL (@numero/@lid casando com mentions),
  // nunca "participante (ID oculto)".
  let p = null;
  if (ctx && ctx.isGroup && ctx.sock && ctx.chatJid) {
    try { p = ident.encontrarParticipante(await ctx.sock.groupMetadata(ctx.chatJid).catch(() => null), jid); } catch {}
  }
  return ident.mencaoDeParticipante(jid, p);
}
async function enviarBotoes(ctx, texto, botoes) {
  return enviarComBotoes(ctx.sock, ctx.chatJid, texto, botoes, { imagem: false });
}

/* ---------------- JOGO DA VELHA ---------------- */
function vencedorVelha(tab) {
  const linhas = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  for (const [a,b,c] of linhas) if (tab[a] && tab[a] === tab[b] && tab[b] === tab[c]) return tab[a];
  return tab.every(Boolean) ? 'empate' : null;
}
async function tabuleiroTexto(s) {
  return s.tab.map((v, i) => v || String(i + 1)).join(' | ');
}
async function enviarVelha(ctx, chave, s, extra) {
  const titulo = 'JOGO DA VELHA';
  const vez = s.vez === 'X' ? s.x : s.o;
  const linhasTxt = [
    '『 改 善 』 K A I Z E N',
    '',
    `𖦹 X: ${s.rotuloX}  |  O: ${s.rotuloO}`,
    `𖦹 Tabuleiro: ${await tabuleiroTexto(s)}`,
    `𖦹 Vez de: ${s.vez === 'X' ? s.rotuloX : s.rotuloO} (${s.vez})`,
    ...(extra ? [`𖦹 ${extra}`] : [])
  ];
  const texto = linhasTxt.join('\n');
  let img = null;
  try { img = await require('../imagens/gerador').velha({ tabuleiro: s.tab, titulo: 'JOGO DA VELHA' }); } catch {}
  if (img) await ctx.sock.sendMessage(ctx.chatJid, { image: img, caption: texto, mentions: [s.x, s.o].filter(Boolean) }, { quoted: ctx.msg });
  else await ctx.sock.sendMessage(ctx.chatJid, { text: texto, mentions: [s.x, s.o].filter(Boolean) }, { quoted: ctx.msg });
  const botoes = [];
  for (let i = 0; i < 9; i++) if (!s.tab[i]) botoes.push({ id: `mini:velha:${chave}:${i}`, text: `Casa ${i + 1}` });
  if (botoes.length) await enviarBotoes(ctx, cartao(titulo, [`𖦹 Vez de ${s.vez === 'X' ? s.rotuloX : s.rotuloO} — toque em uma casa livre.`]), botoes.slice(0, 10));
}
async function iniciarVelha(ctx) {
  const desafiado = ctx.mentionedJid || ctx.quotedSenderJid || null;
  if (!desafiado) return ctx.reply(cartao('JOGO DA VELHA', [`𖦹 Desafie alguém: ${ctx.prefix}velha @pessoa`]));
  if (mesmo(desafiado, ctx.userJid)) return ctx.reply(cartao('JOGO DA VELHA', ['𖦹 Você não pode desafiar a si mesmo.']));
  const chave = ctx.chatJid + '|velha';
  if (obter(chave)) return ctx.reply(cartao('JOGO DA VELHA', ['𖦹 Já existe uma partida ou desafio aguardando neste grupo. Aguarde terminar ou expirar (5 min).']));
  const rotuloDesafiante = await rotulo(ctx, ctx.userJid);
  const rotuloDesafiado = await rotulo(ctx, desafiado);
  novaSessao(chave, { tipo: 'velha', estado: 'aguardando', x: ctx.userJid, o: desafiado, rotuloX: rotuloDesafiante, rotuloO: rotuloDesafiado, tab: Array(9).fill(''), vez: 'X' });
  const texto = cartao('JOGO DA VELHA', [
    `𖦹 ${rotuloDesafiado} foi desafiado(a) para uma partida de JOGO DA VELHA por ${rotuloDesafiante}!`,
    '𖦹 O que deseja fazer?'
  ]);
  await enviarBotoes(ctx, texto, [
    { id: `mini:velhaAceitar:${chave}`, text: '✅ Aceitar desafio' },
    { id: `mini:velhaRecusar:${chave}`, text: '❌ Recusar desafio' }
  ]);
  try { await ctx.sock.sendMessage(ctx.chatJid, { text: texto, mentions: [desafiado] }, { quoted: ctx.msg }); } catch {}
}
async function cliqueVelha(ctx, id, partes) {
  const acao = partes[0];
  // Jogada: mini:velha:<chave>:<casa> — a última parte é a casa, não a chave.
  // Aceitar/recusar: mini:velhaAceitar:<chave> (sem casa no fim).
  const chave = acao === 'velha' ? partes.slice(1, -1).join(':') : partes.slice(1).join(':');
  const s = obter(chave);
  if (!s || s.tipo !== 'velha') { await ctx.reply(cartao('JOGO DA VELHA', ['𖦹 Partida expirada ou não encontrada. Use ' + ctx.prefix + 'velha @pessoa para começar de novo.'])); return true; }
  const quem = ctx.userJid;
  if (acao === 'velhaAceitar') {
    if (!mesmo(quem, s.o)) { await ctx.reply(cartao('JOGO DA VELHA', ['𖦹 Apenas o desafiado pode aceitar este desafio.'])); return true; }
    s.estado = 'jogando'; s.expiraEm = Date.now() + TTL_MS;
    await enviarVelha(ctx, chave, s, 'Desafio aceito! Boa partida!');
    return true;
  }
  if (acao === 'velhaRecusar') {
    if (!mesmo(quem, s.o)) { await ctx.reply(cartao('JOGO DA VELHA', ['𖦹 Apenas o desafiado pode recusar este desafio.'])); return true; }
    encerrar(chave);
    await ctx.reply(cartao('JOGO DA VELHA', [`𖦹 ${s.rotuloO} recusou o desafio de ${s.rotuloX}.`]));
    return true;
  }
  if (acao === 'velha') {
    if (s.estado !== 'jogando') { await ctx.reply(cartao('JOGO DA VELHA', ['𖦹 A partida ainda não começou (aguardando aceite).'])); return true; }
    const casa = Number(partes[partes.length - 1]);
    const ehX = mesmo(quem, s.x), ehO = mesmo(quem, s.o);
    if (!ehX && !ehO) { await ctx.reply(cartao('JOGO DA VELHA', ['𖦹 Terceiros não podem interferir nesta partida.'])); return true; }
    const simbolo = ehX ? 'X' : 'O';
    if (simbolo !== s.vez) { await ctx.reply(cartao('JOGO DA VELHA', [`𖦹 Não é sua vez: agora joga ${s.vez}.`], )); return true; }
    if (!Number.isInteger(casa) || casa < 0 || casa > 8 || s.tab[casa]) { await ctx.reply(cartao('JOGO DA VELHA', ['𖦹 Casa inválida ou já ocupada.'])); return true; }
    s.tab[casa] = simbolo;
    const v = vencedorVelha(s.tab);
    if (v === 'empate') { encerrar(chave); await ctx.reply(cartao('JOGO DA VELHA', ['𖦹 Empate! Ninguém venceu desta vez.', `𖦹 Tabuleiro final: ${await tabuleiroTexto(s)}`])); return true; }
    if (v) {
      const vencedorJid = v === 'X' ? s.x : s.o;
      const vencedorRotulo = v === 'X' ? s.rotuloX : s.rotuloO;
      pontuar(vencedorJid, 20);
      encerrar(chave);
      await ctx.reply(cartao('JOGO DA VELHA', [`𖦹 ${vencedorRotulo} venceu a partida! +20 pts`, `𖦹 Tabuleiro final: ${await tabuleiroTexto(s)}`]));
      return true;
    }
    s.vez = s.vez === 'X' ? 'O' : 'X';
    s.expiraEm = Date.now() + TTL_MS;
    await enviarVelha(ctx, chave, s);
    return true;
  }
  return false;
}

/* ---------------- PEDRA, PAPEL E TESOURA ---------------- */
const OPCOES_PPT = ['pedra', 'papel', 'tesoura'];
function resultadoPpt(a, b) {
  if (a === b) return 'empate';
  const vence = { pedra: 'tesoura', papel: 'pedra', tesoura: 'papel' };
  return vence[a] === b ? 'a' : 'b';
}
async function iniciarPpt(ctx) {
  const adversario = ctx.mentionedJid || ctx.quotedSenderJid || null;
  const escolha = String((ctx.args && ctx.args[0]) || '').toLowerCase();
  const chave = ctx.chatJid + '|ppt|' + encJid(ctx.userJid) + '|' + encJid(adversario || 'bot');
  if (adversario && mesmo(adversario, ctx.userJid)) return ctx.reply(cartao('PEDRA, PAPEL E TESOURA', ['𖦹 Você não pode desafiar a si mesmo.']));
  if (obter(chave)) return ctx.reply(cartao('PEDRA, PAPEL E TESOURA', ['𖦹 Você já tem uma partida aguardando. Escolha uma opção nos botões.']));
  if (!adversario) {
    // Contra o bot: botões (ou argumento direto, legado preservado).
    if (OPCOES_PPT.includes(escolha)) return resolverPptBot(ctx, escolha);
    novaSessao(chave, { tipo: 'ppt', modo: 'bot', a: ctx.userJid, rotuloA: await rotulo(ctx, ctx.userJid) });
    await enviarBotoes(ctx, cartao('PEDRA, PAPEL E TESOURA', ['𖦹 Escolha sua jogada contra o Kaizen:']), OPCOES_PPT.map(op => ({ id: `mini:ppt:${chave}:${op}`, text: op === 'pedra' ? '🪨 Pedra' : (op === 'papel' ? '📄 Papel' : '✂️ Tesoura') })));
    return;
  }
  novaSessao(chave, { tipo: 'ppt', modo: 'pvp', a: ctx.userJid, b: adversario, rotuloA: await rotulo(ctx, ctx.userJid), rotuloB: await rotulo(ctx, adversario), escolhas: {} });
  const texto = cartao('PEDRA, PAPEL E TESOURA', [`𖦹 ${await rotulo(ctx, adversario)} desafiado(a) por ${await rotulo(ctx, ctx.userJid)}!`, '𖦹 Cada um toca na sua escolha nos botões abaixo. O resultado só aparece quando os dois escolherem.']);
  await enviarBotoes(ctx, texto, OPCOES_PPT.map(op => ({ id: `mini:ppt:${chave}:${op}`, text: op === 'pedra' ? '🪨 Pedra' : (op === 'papel' ? '📄 Papel' : '✂️ Tesoura') })));
  try { await ctx.sock.sendMessage(ctx.chatJid, { text: texto, mentions: [adversario] }, { quoted: ctx.msg }); } catch {}
}
async function resolverPptBot(ctx, escolhaA) {
  const bot = OPCOES_PPT[Math.floor(Math.random() * 3)];
  const r = resultadoPpt(escolhaA, bot);
  const linhas = [
    `𖦹 Você: ${escolhaA}  |  Kaizen: ${bot}`,
    r === 'empate' ? '𖦹 Empate!' : (r === 'a' ? '𖦹 Você venceu! +10 pts' : '𖦹 O Kaizen venceu desta vez.')
  ];
  if (r === 'a') pontuar(ctx.userJid, 10);
  await ctx.reply(cartao('PEDRA, PAPEL E TESOURA', linhas));
  await enviarBotoes(ctx, cartao('PEDRA, PAPEL E TESOURA', ['𖦹 Jogar de novo?']), OPCOES_PPT.map(op => ({ id: `mini:pptBot:${op}`, text: op === 'pedra' ? '🪨 Pedra' : (op === 'papel' ? '📄 Papel' : '✂️ Tesoura') })));
}
async function cliquePpt(ctx, id, partes) {
  // mini:pptBot:<opcao>  |  mini:ppt:<chave...>:<opcao>
  if (partes[0] === 'pptBot') {
    const op = partes[1];
    if (!OPCOES_PPT.includes(op)) return true;
    await resolverPptBot(ctx, op);
    return true;
  }
  if (partes[0] !== 'ppt') return false;
  const op = partes[partes.length - 1];
  const chave = partes.slice(1, -1).join(':');
  if (!OPCOES_PPT.includes(op)) return true;
  const s = obter(chave);
  if (!s || s.tipo !== 'ppt') { await ctx.reply(cartao('PEDRA, PAPEL E TESOURA', ['𖦹 Partida expirada ou não encontrada.'])); return true; }
  if (s.modo === 'bot') {
    if (!mesmo(ctx.userJid, s.a)) { await ctx.reply(cartao('PEDRA, PAPEL E TESOURA', ['𖦹 Apenas quem iniciou pode jogar esta partida.'])); return true; }
    encerrar(chave);
    await resolverPptBot(ctx, op);
    return true;
  }
  const ehA = mesmo(ctx.userJid, s.a), ehB = mesmo(ctx.userJid, s.b);
  if (!ehA && !ehB) { await ctx.reply(cartao('PEDRA, PAPEL E TESOURA', ['𖦹 Apenas os dois jogadores podem escolher nesta partida.'])); return true; }
  const lado = ehA ? 'a' : 'b';
  if (s.escolhas[lado]) { await ctx.reply(cartao('PEDRA, PAPEL E TESOURA', ['𖦹 Você já escolheu. Aguardando o adversário.'])); return true; }
  s.escolhas[lado] = op;
  if (!s.escolhas.a || !s.escolhas.b) {
    await ctx.reply(cartao('PEDRA, PAPEL E TESOURA', ['𖦹 Escolha registrada. Aguardando o outro jogador...']));
    return true;
  }
  const r = resultadoPpt(s.escolhas.a, s.escolhas.b);
  const linhas = [
    `𖦹 ${s.rotuloA}: ${s.escolhas.a}  |  ${s.rotuloB}: ${s.escolhas.b}`,
    r === 'empate' ? '𖦹 Empate!' : (r === 'a' ? `𖦹 ${s.rotuloA} venceu! +15 pts` : `𖦹 ${s.rotuloB} venceu! +15 pts`)
  ];
  if (r === 'a') pontuar(s.a, 15);
  if (r === 'b') pontuar(s.b, 15);
  encerrar(chave);
  await ctx.reply(cartao('PEDRA, PAPEL E TESOURA', linhas));
  return true;
}

/* ---------------- FORCA (botões A–Z) ---------------- */
const FORCA_CATS = {
  'animais': ['gato', 'cachorro', 'elefante', 'girafa', 'tubarao', 'borboleta'],
  'frutas': ['banana', 'morango', 'abacaxi', 'laranja', 'melancia'],
  'paises': ['brasil', 'japao', 'canada', 'italia', 'egito'],
  'kaizen': ['melhoria', 'continua', 'evolucao', 'sistema', 'tecnologia', 'whatsapp']
};
function todasPalavras() { return Object.values(FORCA_CATS).flat(); }
async function enviarForca(ctx, chave, s) {
  const exib = s.palavra.split('').map(c => s.tentadas.includes(c) ? c : '_').join(' ');
  const livres = 'abcdefghijklmnopqrstuvwxyz'.split('').filter(l => !s.tentadas.includes(l));
  const texto = cartao('JOGO DA FORCA', [
    `𖦹 Categoria: ${s.categoria}`,
    `𖦹 Palavra: ${exib}`,
    `𖦹 Erros: ${s.erros}/6`,
    `𖦹 Tentadas: ${s.tentadas.join(', ') || '-'}`,
    '𖦹 Toque em uma letra para tentar.'
  ]);
  const botoes = livres.slice(0, 10).map(l => ({ id: `mini:forca:${chave}:${l}`, text: l.toUpperCase() }));
  await enviarBotoes(ctx, texto, botoes);
  if (livres.length > 10) await enviarBotoes(ctx, cartao('JOGO DA FORCA', ['𖦹 Letras restantes (parte 2):']), livres.slice(10, 20).map(l => ({ id: `mini:forca:${chave}:${l}`, text: l.toUpperCase() })));
}
async function iniciarForca(ctx) {
  const chave = ctx.chatJid + '|forca';
  let s = obter(chave);
  const letraArg = String((ctx.args && ctx.args[0]) || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (!s) {
    const catNome = String((ctx.args && ctx.args[0]) || '').toLowerCase();
    const cats = Object.keys(FORCA_CATS);
    const categoria = cats.includes(catNome) ? catNome : cats[Math.floor(Math.random() * cats.length)];
    const palavra = FORCA_CATS[categoria][Math.floor(Math.random() * FORCA_CATS[categoria].length)];
    s = novaSessao(chave, { tipo: 'forca', categoria, palavra, tentadas: [], erros: 0, dono: ctx.userJid });
  }
  if (letraArg && /^[a-z]$/.test(letraArg)) { await aplicarLetraForca(ctx, chave, s, letraArg); return; }
  await enviarForca(ctx, chave, s);
}
async function aplicarLetraForca(ctx, chave, s, letra) {
  if (s.tentadas.includes(letra)) { await ctx.reply(cartao('JOGO DA FORCA', [`𖦹 A letra ${letra.toUpperCase()} já foi tentada.`])); return; }
  s.tentadas.push(letra);
  if (!s.palavra.includes(letra)) s.erros++;
  s.expiraEm = Date.now() + TTL_MS;
  const exib = s.palavra.split('').map(c => s.tentadas.includes(c) ? c : '_').join(' ');
  const venceu = !exib.includes('_');
  if (venceu) { pontuar(ctx.userJid, 15); encerrar(chave); await ctx.reply(cartao('JOGO DA FORCA', ['𖦹 Você venceu! A palavra era: ' + s.palavra, '𖦹 +15 pts'])); return; }
  if (s.erros >= 6) { encerrar(chave); await ctx.reply(cartao('JOGO DA FORCA', ['𖦹 Fim de jogo! A palavra era: ' + s.palavra])); return; }
  await enviarForca(ctx, chave, s);
}
async function cliqueForca(ctx, id, partes) {
  if (partes[0] !== 'forca') return false;
  const letra = partes[partes.length - 1];
  const chave = partes.slice(1, -1).join(':');
  const s = obter(chave);
  if (!s || s.tipo !== 'forca') { await ctx.reply(cartao('JOGO DA FORCA', ['𖦹 Partida expirada. Use ' + ctx.prefix + 'forca para começar de novo.'])); return true; }
  if (!/^[a-z]$/.test(letra || '')) return true;
  await aplicarLetraForca(ctx, chave, s, letra);
  return true;
}

/* ---------------- QUIZ (4 alternativas) ---------------- */
const QUIZ_BANCO = [
  { q: 'Qual é a capital do Brasil?', op: ['São Paulo', 'Brasília', 'Rio de Janeiro', 'Salvador'], certa: 1, nivel: 'fácil' },
  { q: 'Quanto é 7 × 8?', op: ['48', '54', '56', '63'], certa: 2, nivel: 'fácil' },
  { q: 'Qual é a fórmula química da água?', op: ['CO2', 'H2O', 'O2', 'NaCl'], certa: 1, nivel: 'fácil' },
  { q: 'Em que ano foi a independência do Brasil?', op: ['1808', '1822', '1889', '1930'], certa: 1, nivel: 'médio' },
  { q: 'Quem escreveu Dom Casmurro?', op: ['Machado de Assis', 'José de Alencar', 'Clarice Lispector', 'Monteiro Lobato'], certa: 0, nivel: 'médio' },
  { q: 'Qual é o maior planeta do sistema solar?', op: ['Marte', 'Saturno', 'Júpiter', 'Netuno'], certa: 2, nivel: 'médio' },
  { q: 'Qual é o idioma mais falado do mundo?', op: ['Espanhol', 'Inglês', 'Mandarim', 'Hindi'], certa: 2, nivel: 'difícil' },
  { q: 'Quem pintou a Mona Lisa?', op: ['Van Gogh', 'Picasso', 'Da Vinci', 'Rembrandt'], certa: 2, nivel: 'médio' },
  { q: 'Qual é a capital do Japão?', op: ['Seul', 'Pequim', 'Tóquio', 'Bangcoc'], certa: 2, nivel: 'fácil' },
  { q: 'Quanto é 15% de 200?', op: ['20', '25', '30', '35'], certa: 2, nivel: 'difícil' }
];
async function enviarQuiz(ctx, chave, s) {
  const texto = cartao('KAIZEN QUIZ', [
    `𖦹 Nível: ${s.nivel}`,
    `𖦹 Pergunta: ${s.q}`,
    '𖦹 Toque na alternativa correta. Só a primeira resposta de cada pessoa conta.'
  ]);
  await enviarBotoes(ctx, texto, s.op.map((o, i) => ({ id: `mini:quiz:${chave}:${i}`, text: String(o).slice(0, 20) })));
}
async function iniciarQuiz(ctx) {
  const chave = ctx.chatJid + '|quiz';
  if (obter(chave)) return ctx.reply(cartao('KAIZEN QUIZ', ['𖦹 Já existe uma pergunta ativa. Toque em uma alternativa para responder.']));
  const q = QUIZ_BANCO[Math.floor(Math.random() * QUIZ_BANCO.length)];
  // Embaralha as alternativas mantendo a certa localizada.
  const op = q.op.map((texto, i) => ({ texto, certa: i === q.certa }));
  for (let i = op.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [op[i], op[j]] = [op[j], op[i]]; }
  const s = novaSessao(chave, { tipo: 'quiz', q: q.q, nivel: q.nivel, op: op.map(o => o.texto), certaIdx: op.findIndex(o => o.certa), respondidas: {} });
  await enviarQuiz(ctx, chave, s);
}
async function cliqueQuiz(ctx, id, partes) {
  if (partes[0] !== 'quiz') return false;
  const idx = Number(partes[partes.length - 1]);
  const chave = partes.slice(1, -1).join(':');
  const s = obter(chave);
  if (!s || s.tipo !== 'quiz') { await ctx.reply(cartao('KAIZEN QUIZ', ['𖦹 Pergunta expirada ou já encerrada. Use ' + ctx.prefix + 'quiz para uma nova.'])); return true; }
  const quem = encJid(ctx.userJid);
  if (s.respondidas[quem]) { await ctx.reply(cartao('KAIZEN QUIZ', ['𖦹 Você já respondeu esta pergunta.'])); return true; }
  s.respondidas[quem] = idx;
  const certa = idx === s.certaIdx;
  if (certa) pontuar(ctx.userJid, 10);
  const restantes = 3 - Object.keys(s.respondidas).length;
  await ctx.reply(cartao('KAIZEN QUIZ', [
    certa ? '𖦹 Correto! +10 pts' : '𖦹 Incorreto.',
    `𖦹 Resposta certa: ${s.op[s.certaIdx]}`,
    restantes > 0 ? `𖦹 ${restantes} chance(s) restante(s) neste grupo.` : '𖦹 Pergunta encerrada.'
  ]));
  if (restantes <= 0) encerrar(chave);
  return true;
}

/* ---------------- ROTEADOR mini: ---------------- */
async function tratarCliqueMini(ctx, id) {
  const partes = String(id || '').slice('mini:'.length).split(':');
  const acao = partes[0];
  if (acao === 'velha' || acao === 'velhaAceitar' || acao === 'velhaRecusar') return cliqueVelha(ctx, id, partes);
  if (acao === 'ppt' || acao === 'pptBot') return cliquePpt(ctx, id, partes);
  if (acao === 'forca') return cliqueForca(ctx, id, partes);
  if (acao === 'quiz') return cliqueQuiz(ctx, id, partes);
  return false;
}

module.exports = {
  iniciarVelha, iniciarPpt, iniciarForca, iniciarQuiz,
  tratarCliqueMini, vencedorVelha, resultadoPpt,
  _sessoes: sessoes, _limpar: () => sessoes.clear()
};
