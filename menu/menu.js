'use strict';
const { cabecalho, cartao, rodape, listarNumerado, enviarComBotoes } = require('../sistema/identidade-visual');

const CATEGORIAS_PRINCIPAL = [
  { id: 'admin', titulo: 'MenuAdm', menu: 'menuadm' },
  { id: 'downloads', titulo: 'Downloads', menu: 'menudownloads' },
  { id: 'figurinhas', titulo: 'Stickers', menu: 'menufigurinhas' },
  { id: 'jogos', titulo: 'Games', menu: 'menujogos' },
  { id: 'brincadeiras', titulo: 'Brincadeiras', menu: 'menubrincadeiras' },
  { id: 'ferramentas', titulo: 'Tools', menu: 'menuferramentas' },
  { id: 'utils', titulo: 'Utils', menu: 'menuutils' },
  { id: 'dono', titulo: 'MenuDono', menu: 'menudono' }
];
// Quatro botoes oficiais do menu principal (super prompt §2).
const BOTOES_PRINCIPAL = [
  { id: 'menu:principal', text: '🚀 Menu Principal' },
  { id: 'menu:menuadm', text: '🛡️ MenuAdm' },
  { id: 'menu:menudono', text: '👑 MenuDono' },
  { id: 'menu:menubrincadeiras', text: '🎮 Brincadeiras' }
];

function montarMenuPrincipal(ctx) {
  const total = ctx.registry ? ctx.registry.tamanho() : 0;
  // Menu INICIAL (pedido do dono): SOMENTE o cabeçalho + "selecione uma
  // opção" — abaixo disso ficam só os botões. Sem lista de categorias,
  // sem comandos e sem rodapé. O botão "Menu Principal" abre OUTRO menu
  // (montarMenuCompleto) com as categorias e comandos reais.
  const linhas = [
    cabecalho({ totalCommands: total }),
    '',
    '「 selecione uma opção 」'
  ];
  return linhas.join('\n');
}
async function enviarMenuPrincipal(sock, ctx) {
  const texto = montarMenuPrincipal(ctx);
  // Baileys 7 interactive/nativeFlow aceita até 10 quick replies numa
  // mensagem só (MAX_QUICK_REPLY_BUTTONS=10 no Baileys instalado) — os 4
  // botões oficiais vão juntos, com a imagem do menu no header. O limite
  // de 3 era do replyButtons legado e dividia o menu em duas mensagens.
  await enviarComBotoes(sock, ctx.chatJid, texto, BOTOES_PRINCIPAL);
}
// ---- MENU PRINCIPAL COMPLETO: outro menu (botão "Menu Principal"),
// com as categorias e os comandos REAIS do registro (inclui addcases já
// instalados). Um bloco por categoria existente, prefixo real por comando.
const TODAS_CATEGORIAS = [
  { id: 'admin', titulo: 'MenuAdm', emoji: '🛡️' },
  { id: 'downloads', titulo: 'Downloads', emoji: '⬇️' },
  { id: 'figurinhas', titulo: 'Stickers', emoji: '🎨' },
  { id: 'jogos', titulo: 'Games', emoji: '🎮' },
  { id: 'brincadeiras', titulo: 'Brincadeiras', emoji: '🎉' },
  { id: 'ferramentas', titulo: 'Tools', emoji: '🧰' },
  { id: 'utils', titulo: 'Utils', emoji: '🔧' },
  { id: 'dono', titulo: 'MenuDono', emoji: '👑' },
  { id: 'outros', titulo: 'Outros', emoji: '📦' },
  { id: 'grupo', titulo: 'Grupo', emoji: '👥' }
];
function tituloCategoria(id) {
  const c = TODAS_CATEGORIAS.find(x => x.id === id);
  return c ? `${c.emoji} ${c.titulo}` : String(id);
}
function montarMenuCompleto(ctx) {
  const cfg = require('../sistema/identidade-visual').lerConfig();
  const linhas = [
    '『 改 善 』 K A I Z E N',
    '',
    `𖦹 Creator : ${cfg.creator || 'Wender Dev'}`,
    `𖦹 System  : ${cfg.system || 'Kaizen Bot'}`,
    '',
    '「 MENU PRINCIPAL 」',
    ''
  ];
  for (const c of TODAS_CATEGORIAS) {
    const cmds = ctx.registry ? ctx.registry.porCategoria(c.id) : [];
    if (!cmds.length) continue;
    linhas.push(`「 ${tituloCategoria(c.id).toUpperCase()} 」`, '');
    linhas.push(...cmds.map(n => `𖦹 ${ctx.prefix}${n}`), '');
  }
  linhas.push(rodape());
  return linhas.join('\n');
}
async function enviarMenuCompleto(sock, ctx) {
  const texto = montarMenuCompleto(ctx);
  await enviarComBotoes(sock, ctx.chatJid, texto, [
    { id: 'menu:menu', text: '🏠 Início' },
    { id: 'menu:menubrincadeiras', text: '🎮 Brincadeiras' },
    { id: 'menu:menuadm', text: '🛡️ MenuAdm' },
    { id: 'menu:menudono', text: '👑 MenuDono' }
  ], { imagem: false });
}
function montarMenuCategoria(ctx, categoriaId) {
  const cat = CATEGORIAS_PRINCIPAL.find(c => c.id === categoriaId);
  const titulo = cat ? cat.titulo : categoriaId;
  const cmds = ctx.registry ? ctx.registry.porCategoria(categoriaId) : [];
  // Submenu: identidade Kaizen enxuta (Creator/System + INITIALIZED) e
  // SOMENTE os comandos da categoria — sem Requested by/Prefix.
  const cfg = require('../sistema/identidade-visual').lerConfig();
  const linhas = [
    '『 改 善 』 K A I Z E N',
    '',
    `𖦹 Creator : ${cfg.creator || 'Wender Dev'}`,
    `𖦹 System  : ${cfg.system || 'Kaizen Bot'}`,
    '',
    `「 MENU DE ${titulo.toUpperCase()} 」`,
    ''
  ];
  if (!cmds.length) linhas.push('𖦹 Nenhum comando nesta categoria.');
  else linhas.push(...cmds.map((n, i) => `𖦹 ${String(i + 1).padStart(2, '0')}. ${ctx.prefix}${n}`));
  linhas.push('', rodape());
  return linhas.join('\n');
}
// ---- Brincadeiras: 4 subcategorias (Mini Games ficam DENTRO de
// Brincadeiras, como pedido) + os comandos legados continuam listados.
// Os minigames em si vivem na categoria 'jogos' (arquivos velha/ppt/
// forca/quiz) e são apenas APRESENTADOS aqui — nada foi movido/removido.
const SUBCATEGORIAS_BRINC = [
  { id: 'minigames', titulo: 'Mini Games', emoji: '🎮' },
  { id: 'acoes', titulo: 'Ações entre Membros', emoji: '🤝' },
  { id: 'medidores', titulo: 'Medidores', emoji: '📊' },
  { id: 'rankings', titulo: 'Rankings', emoji: '🏆' }
];
const MEDIDORES_CONHECIDOS = new Set([
  'amizade', 'amizade2', 'atitude', 'azar', 'beleza', 'carisma', 'charme', 'confianca', 'coragem',
  'criatividade', 'criatividadesocial', 'destemor', 'energia', 'estilo', 'fofura', 'generosidade',
  'gostosura', 'habilidade', 'humildade', 'humor', 'inteligencia', 'magnetismo',
  'misterio', 'paciencia', 'popularidade', 'preguica', 'resenha', 'riqueza', 'sabedoria', 'sorte',
  'compatibilidade', 'ship'
]);
const ACOES_CONHECIDAS = new Set([
  'abraco', 'abraco2', 'abraco3', 'abracar2', 'agradecer', 'animar', 'aplaudir', 'beijar', 'beijo',
  'beijo2', 'cantada', 'cantar', 'carinho', 'chorar', 'comer', 'competir', 'consolar', 'convidar',
  'correr', 'cumprimentar', 'cumprimentar2', 'cumprimentar3', 'dancar', 'dancar2', 'declamar',
  'desafiar2', 'desafio', 'dueloconhecimento', 'dupla', 'elogiar', 'escolher', 'homenagear',
  'incentivar', 'presentear', 'provocar', 'pular', 'rir', 'saudacao', 'saudar', 'soco', 'tapa',
  'trollar', 'batalhameme', 'disputapiada', 'aventura', 'dormir', 'beber', 'improvisacao',
  'parabenizar', 'parceria', 'sorteio2', 'casal'
]);
function listasBrincadeiras(registry) {
  const todas = registry ? registry.porCategoria('brincadeiras') : [];
  const minigames = ['velha', 'ppt', 'forca', 'quiz'];
  const medidores = todas.filter(n => MEDIDORES_CONHECIDOS.has(n) || (registry.buscar(n) || {}).subcategoria === 'medidores');
  const acoes = todas.filter(n => ACOES_CONHECIDAS.has(n) || (registry.buscar(n) || {}).subcategoria === 'acoes');
  const rankings = todas.filter(n => /^rank/.test(n) && n !== 'rankativo');
  const classificadas = new Set([...medidores, ...acoes, ...rankings]);
  const outras = todas.filter(n => !classificadas.has(n));
  return { minigames, medidores, acoes, rankings, outras, total: todas.length };
}
function montarMenuBrincadeiras(ctx) {
  const cfg = require('../sistema/identidade-visual').lerConfig();
  const L = listasBrincadeiras(ctx.registry);
  // UM ÚNICO menu em texto (pedido do dono): Mini Games, Ações entre
  // Membros, Medidores e Rankings com os comandos embaixo de cada seção
  // — sem um botão por categoria/subcategoria.
  const linhas = [
    '『 改 善 』 K A I Z E N',
    '',
    `𖦹 Creator : ${cfg.creator || 'Wender Dev'}`,
    `𖦹 System  : ${cfg.system || 'Kaizen Bot'}`,
    '',
    '「 MENU DE BRINCADEIRAS 」',
    ''
  ];
  linhas.push('「 🎮 MINI GAMES 」', '');
  linhas.push(
    `𖦹 ${ctx.prefix}velha @pessoa — jogo da velha por botões`,
    `𖦹 ${ctx.prefix}ppt — pedra, papel e tesoura (botões)`,
    `𖦹 ${ctx.prefix}ppt @pessoa — desafio com escolha secreta`,
    `𖦹 ${ctx.prefix}forca — forca por botões A–Z`,
    `𖦹 ${ctx.prefix}quiz — quiz com 4 alternativas (botões)`,
    ''
  );
  linhas.push('「 🤝 AÇÕES ENTRE MEMBROS 」', '');
  linhas.push(`𖦹 ${ctx.prefix}quemelider @pessoa interage com a pessoa; sem @ sorteia um membro.`, '');
  linhas.push(...L.acoes.map(n => `𖦹 ${ctx.prefix}${n}`), '');
  linhas.push('「 📊 MEDIDORES 」', '');
  linhas.push(`𖦹 ${ctx.prefix}rico — mede você; ${ctx.prefix}rico @pessoa mede a pessoa.`, '');
  linhas.push(...L.medidores.map(n => `𖦹 ${ctx.prefix}${n}`), '');
  linhas.push('「 🏆 RANKINGS 」', '');
  linhas.push('𖦹 TOP 5: sorteia 5 participantes reais do grupo e menciona cada um.', `𖦹 ${ctx.prefix}rankrico @pessoa mede só a pessoa citada.`, '');
  linhas.push(...L.rankings.map(n => `𖦹 ${ctx.prefix}${n}`), '');
  if (L.outras.length) {
    linhas.push('「 🎉 OUTRAS BRINCADEIRAS 」', '');
    linhas.push(...L.outras.map(n => `𖦹 ${ctx.prefix}${n}`), '');
  }
  linhas.push(
    `𖦹 ${ctx.prefix}brincadeiras minigames|acoes|medidores|rankings abre só aquela seção.`,
    '',
    rodape()
  );
  return linhas.join('\n');
}
async function enviarMenuBrincadeiras(sock, ctx) {
  const texto = montarMenuBrincadeiras(ctx);
  await enviarComBotoes(sock, ctx.chatJid, texto, [
    { id: 'menu:principal', text: '📋 Menu Completo' },
    { id: 'menu:menu', text: '🏠 Início' }
  ], { imagem: false });
}
function montarSubmenuBrincadeiras(ctx, subId) {
  const cfg = require('../sistema/identidade-visual').lerConfig();
  const L = listasBrincadeiras(ctx.registry);
  const sub = SUBCATEGORIAS_BRINC.find(s => s.id === subId) || SUBCATEGORIAS_BRINC[0];
  const itens = subId === 'minigames' ? L.minigames
    : subId === 'medidores' ? L.medidores
    : subId === 'rankings' ? L.rankings
    : L.acoes;
  const linhas = [
    '『 改 善 』 K A I Z E N',
    '',
    `𖦹 Creator : ${cfg.creator || 'Wender Dev'}`,
    `𖦹 System  : ${cfg.system || 'Kaizen Bot'}`,
    '',
    `「 ${sub.emoji} ${sub.titulo.toUpperCase()} 」`,
    ''
  ];
  if (subId === 'minigames') {
    linhas.push(
      `𖦹 ${ctx.prefix}velha @pessoa — jogo da velha por botões`,
      `𖦹 ${ctx.prefix}ppt — pedra, papel e tesoura (botões)`,
      `𖦹 ${ctx.prefix}ppt @pessoa — desafio com escolha secreta`,
      `𖦹 ${ctx.prefix}forca — forca por botões A–Z`,
      `𖦹 ${ctx.prefix}quiz — quiz com 4 alternativas (botões)`,
      ''
    );
  } else if (subId === 'medidores') {
    linhas.push(`𖦹 ${ctx.prefix}rico — mede você; ${ctx.prefix}rico @pessoa mede a pessoa.`, '');
    linhas.push(...itens.map((n, i) => `𖦹 ${String(i + 1).padStart(2, '0')}. ${ctx.prefix}${n}`), '');
  } else if (subId === 'rankings') {
    linhas.push('𖦹 TOP 5: sorteia 5 participantes reais do grupo e menciona cada um.', `𖦹 ${ctx.prefix}rankrico @pessoa mede só a pessoa citada.`, '');
    linhas.push(...itens.map((n, i) => `𖦹 ${String(i + 1).padStart(2, '0')}. ${ctx.prefix}${n}`), '');
  } else {
    linhas.push(`𖦹 ${ctx.prefix}quemelider @pessoa interage com a pessoa; sem @ sorteia um membro.`, '');
    linhas.push(...itens.map((n, i) => `𖦹 ${String(i + 1).padStart(2, '0')}. ${ctx.prefix}${n}`), '');
  }
  linhas.push(rodape());
  return linhas.join('\n');
}
async function enviarSubmenuBrincadeiras(sock, ctx, subId) {
  const texto = montarSubmenuBrincadeiras(ctx, subId);
  await enviarComBotoes(sock, ctx.chatJid, texto, [
    { id: 'menu:menubrincadeiras', text: '🎮 Brincadeiras' },
    { id: 'menu:principal', text: '📋 Menu Completo' }
  ], { imagem: false });
}
async function enviarMenuCategoria(sock, ctx, categoriaId) {
  if (categoriaId === 'brincadeiras') return enviarMenuBrincadeiras(sock, ctx);
  const texto = montarMenuCategoria(ctx, categoriaId);
  const cat = CATEGORIAS_PRINCIPAL.find(c => c.id === categoriaId);
  await enviarComBotoes(sock, ctx.chatJid, texto, [
    { id: 'menu:principal', text: '📋 Menu Completo' },
    ...(cat ? [{ id: `menu:${cat.menu}`, text: cat.titulo }] : [])
  ], { imagem: false });
}
function categoriasDoMenu(menuId) {
  const mapa = {
    menu: CATEGORIAS_PRINCIPAL.map(c => c.id),
    principal: TODAS_CATEGORIAS.map(c => c.id),
    menuadm: ['admin'],
    menudono: ['dono'],
    menudownloads: ['downloads'],
    menufigurinhas: ['figurinhas'],
    menujogos: ['jogos'],
    menubrincadeiras: ['brincadeiras'],
    menuferramentas: ['ferramentas'],
    menuutils: ['utils']
  };
  return mapa[menuId] || CATEGORIAS_PRINCIPAL.map(c => c.id);
}
module.exports = {
  montarMenuPrincipal, enviarMenuPrincipal, montarMenuCompleto, enviarMenuCompleto, montarMenuCategoria, enviarMenuCategoria, categoriasDoMenu,
  TODAS_CATEGORIAS, tituloCategoria,
  CATEGORIAS_PRINCIPAL, BOTOES_PRINCIPAL,
  SUBCATEGORIAS_BRINC, listasBrincadeiras, montarMenuBrincadeiras, enviarMenuBrincadeiras,
  montarSubmenuBrincadeiras, enviarSubmenuBrincadeiras
};
