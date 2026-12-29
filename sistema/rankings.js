'use strict';
/**
 * RANKINGS TEMÁTICOS (brincadeira) — sistema/rankings.js
 * Dois modos, sem reconstruir o que já existia:
 *  - TOP 5 (padrão em grupo): sorteia 5 participantes REAIS diferentes do
 *    grupo, gera percentual individual p/ cada um (hash estável por
 *    ranking+participante), ordena 1º→5º e envia imagem TOP 5 do gerador
 *    reutilizável (sistema/imagens/gerador.js). Sem 5 elegíveis, avisa.
 *  - Individual (legado, preservado): com @menção/resposta mostra só a
 *    pessoa citada; fora de grupo mostra o autor. montar() segue igual
 *    (testado) e continua sendo a base do percentual de cada participante.
 * Cada ranking mantém sua imagem própria em assets/rankings/<cmd>.png,
 * usada como fallback quando o gerador TOP 5 não está disponível.
 */
const fs = require('fs');
const path = require('path');
const ident = require('./identidade');

const DIR = path.join(__dirname, '..', 'assets', 'rankings');
const FRASES_PADRAO = [
  'O grupo inteiro concorda: esse título é seu.',
  'Nível tão alto que virou assunto no grupo.',
  'A medição foi feita com régua japonesa: precisa e implacável.'
];
const DEFS = [
  ['rankcorno', 'RANK CORNO', '🐂', '#7f1d1d', ['Chifres brilhando mais que troféu.', 'A cornamenta já virou patrimônio do grupo.']],
  ['rankrico', 'RANK RICO', '💰', '#92400e', ['Cofre cheio e humildade em falta.', 'Se o grupo fosse um banco, você era o dono.']],
  ['rankpobre', 'RANK POBRE', '🪙', '#57534e', ['A carteira pede socorro todo fim de mês.', 'Riqueza em experiência, pobreza no bolso.']],
  ['ranksortudo', 'RANK SORTUDO', '🍀', '#15803d', ['A sorte trabalha de plantão por você.', 'Até o azar pede desculpa antes de chegar.']],
  ['rankazarado', 'RANK AZARADO', '🌧️', '#374151', ['Se chover, cai só em você.', 'O azar já tem seu endereço decorado.']],
  ['rankinteligente', 'RANK INTELIGENTE', '🧠', '#1d4ed8', ['Cérebro em modo turbo permanente.', 'As ideias chegam antes da pergunta.']],
  ['rankpreguicoso', 'RANK PREGUIÇOSO', '🦥', '#0f766e', ['Especialista em descansar com estilo.', 'A cama sente sua falta quando você levanta.']],
  ['rankengracado', 'RANK ENGRAÇADO', '😂', '#b45309', ['Risada garantida em até 3 segundos.', 'O grupo ri antes da piada terminar.']],
  ['rankmisterioso', 'RANK MISTERIOSO', '🕵️', '#111827', ['Ninguém sabe nada, e você adora.', 'Sempre três passos à frente do grupo.']],
  ['rankpopular', 'RANK POPULAR', '⭐', '#be185d', ['Todo mundo conhece (e chama) você.', 'Popularidade nível celebridade do grupo.']],
  ['rankresenha', 'RANK RESENHA', '🎤', '#0369a1', ['A resenha começa quando você aparece.', 'Mestre oficial das histórias do grupo.']],
  ['rankfofo', 'RANK FOFO', '🧸', '#db2777', ['Fofura em nível crítico para o grupo.', 'Abraço ambulante certificado.']],
  ['rankdramatico', 'RANK DRAMÁTICO', '🎭', '#6d28d9', ['Cada conversa vira novela das nove.', 'O drama mora do lado da sua casa.']],
  ['ranksumido', 'RANK SUMIDO', '👻', '#475569', ['Some por dias e volta como se nada fosse.', 'O grupo sente falta (às vezes).']],
  ['ranklerdo', 'RANK LERDO', '🐢', '#65a30d', ['Chega sempre depois da festa.', 'A velocidade é uma questão de estilo.']],
  ['rankveloz', 'RANK VELOZ', '⚡', '#dc2626', ['Responde antes de terminarem de digitar.', 'Velocidade digna de corrida oficial.']],
  ['rankcriativo', 'RANK CRIATIVO', '🎨', '#0891b2', ['Ideias saindo pela orelha o tempo todo.', 'O grupo pede a próxima invenção.']],
  ['rankhumilde', 'RANK HUMILDE', '🌿', '#4d7c0f', ['Simplicidade que inspira todo mundo.', 'Nunca se exibe, e mesmo assim brilha.']],
  ['rankvaidoso', 'RANK VAIDOSO', '🪞', '#9333ea', ['O espelho é seu melhor amigo.', 'Estilo impecável do acordar ao dormir.']],
  ['rankciumento', 'RANK CIUMENTO', '💔', '#991b1b', ['Ciúme em nível de detetive particular.', 'Cada emoji estranho é investigado.']],
  ['rankdorminhoco', 'RANK DORMINHOCO', '😴', '#334155', ['Soneca é religião, cama é templo.', 'Dorme em qualquer lugar, a qualquer hora.']],
  ['rankgamer', 'RANK GAMER', '🎮', '#4c1d95', ['O controle nunca sai da mão.', 'Vitória é só questão de tempo.']],
  ['rankotaku', 'RANK OTAKU', '🌸', '#ec4899', ['Anime é estilo de vida, não hobby.', 'A estante confirma tudo.']],
  ['rankmemes', 'RANK MEMES', '🤣', '#f59e0b', ['Biblioteca ambulante de memes.', 'Responde qualquer assunto com meme.']],
  ['ranklendario', 'RANK LENDÁRIO', '🏆', '#b45309', ['Lenda viva dentro do grupo.', 'Histórias suas viram mito urbano.']],
  ['rankcaotico', 'RANK CAÓTICO', '🌀', '#ea580c', ['O caos segue você como sombra.', 'Imprevisível até para você mesmo.']],
  ['rankromantico', 'RANK ROMÂNTICO', '💘', '#e11d48', ['Coração em modo novela mexicana.', 'Cada mensagem vira declaração.']],
  ['rankdetetive', 'RANK DETETIVE', '🔎', '#292524', ['Descobre tudo antes de ser perguntado.', 'Nenhum segredo do grupo está salvo.']],
  ['rankaventureiro', 'RANK AVENTUREIRO', '🧭', '#166534', ['A próxima aventura já está marcada.', 'O mapa é só um ponto de partida.']],
  ['rankchef', 'RANK CHEF', '👨‍🍳', '#9a3412', ['Cozinha como ninguém no grupo.', 'O cheirinho denuncia de longe.']],
  ['rankmusical', 'RANK MUSICAL', '🎵', '#7e22ce', ['Vive com a música ligada.', 'Trilha sonora pessoal em todo momento.']],
  ['rankdancarino', 'RANK DANÇARINO', '💃', '#0e7490', ['Não ouve música parado.', 'O grupo só assiste ao show.']],
  ['rankparceiro', 'RANK PARCEIRO', '🤝', '#15803d', ['Pode contar em qualquer hora.', 'Parceria nível irmão de grupo.']],
  ['rankfofoqueiro', 'RANK FOFOQUEIRO', '👂', '#a21caf', ['Sabe de tudo antes de acontecer.', 'A fonte oficial do grupo.']],
  ['rankmito', 'RANK MITO', '🔥', '#854d0e', ['Mito confirmado pela medição Kaizen.', 'O grupo inteiro testemunha.']],
  ['rankfantasma', 'RANK FANTASMA', '👻', '#64748b', ['Aparece, some e ninguém entende.', 'Presença quase sobrenatural no grupo.']],
  ['rankinfluente', 'RANK INFLUENTE', '📣', '#1e40af', ['Uma palavra sua muda o grupo.', 'Influência medida em tempo real.']],
  ['rankvisionario', 'RANK VISIONÁRIO', '🔮', '#155e75', ['Enxerga o futuro do grupo.', 'Ideias de outro planeta.']],
  ['rankcomedia', 'RANK COMÉDIA', '🎪', '#ca8a04', ['Stand-up improvisado a toda hora.', 'O riso é trilha garantida.']],
  ['ranksobrevivente', 'RANK SOBREVIVENTE', '🛡️', '#3f6212', ['Já passou por tudo e segue firme.', 'Sobrevive a qualquer caos do grupo.']],
  ["rankfocado", "RANK FOCADO", "🎯", "#1d4ed8", ["Foco absoluto em qualquer missão.", "Nada tira você do objetivo."]],
  ["rankdisciplinado", "RANK DISCIPLINADO", "⏰", "#0f766e", ["Disciplina de relógio suíço.", "Faz o combinado todos os dias."]],
  ["rankrapido", "RANK RÁPIDO", "🏎️", "#dc2626", ["Rápido em tudo que faz.", "O grupo nem vê você passar."]],
  ["rankforte", "RANK FORTE", "💪", "#991b1b", ["Força bruta e presença forte.", "Levanta até o ânimo do grupo."]],
  ["rankresistente", "RANK RESISTENTE", "🛡️", "#166534", ["Resistência de quem nunca para.", "Segue quando o grupo já cansou."]],
  ["rankagil", "RANK ÁGIL", "🤸", "#ea580c", ["Agilidade em cada movimento.", "Impossível te pegar desprevenido."]],
  ["rankpreciso", "RANK PRECISO", "🎯", "#0369a1", ["Precisão de atirador de elite.", "Acerta no detalhe sempre."]],
  ["rankintuitivo", "RANK INTUITIVO", "🔮", "#7c3aed", ["Intuição que nunca erra.", "Sabe antes de acontecer."]],
  ["rankempatico", "RANK EMPÁTICO", "💗", "#db2777", ["Empatia que o grupo sente.", "Entende todo mundo sem esforço."]],
  ["rankleal", "RANK LEAL", "🤝", "#15803d", ["Lealdade medida sem margem.", "Nunca abandona o grupo."]],
  ["rankhonesto", "RANK HONESTO", "⚖️", "#854d0e", ["Honestidade em nível cristal.", "O grupo confia de olhos fechados."]],
  ["rankambicioso", "RANK AMBICIOSO", "🚀", "#b45309", ["Ambição de quem mira o topo.", "Sonho grande, execução maior."]],
  ["ranklider", "RANK LÍDER", "👑", "#ca8a04", ["Liderança natural do grupo.", "Todo mundo segue sua ideia."]],
  ["rankpersuasivo", "RANK PERSUASIVO", "🎤", "#9333ea", ["Persuasão de mestre da palavra.", "Convence qualquer votação."]],
  ["rankconcentrado", "RANK CONCENTRADO", "🧘", "#475569", ["Concentração profunda sempre.", "O barulho do grupo some perto de você."]],
  ["rankdeterminado", "RANK DETERMINADO", "🏁", "#dc2626", ["Determinação até a linha de chegada.", "Começou, terminou."]],
  ["rankousado", "RANK OUSADO", "😈", "#a21caf", ["Ousadia que o grupo admira.", "Tenta o que ninguém tenta."]],
  ["rankastuto", "RANK ASTUTO", "🦊", "#9a3412", ["Astúcia de quem observa tudo.", "Sempre três passos à frente."]],
  ["rankelegante", "RANK ELEGANTE", "👔", "#111827", ["Elegância em cada detalhe.", "Postura de gala no grupo."]],
  ["ranksimpatico", "RANK SIMPÁTICO", "😊", "#f59e0b", ["Simpatia que conquista o grupo.", "Todo mundo gosta de você."]],
  ["rankalegre", "RANK ALEGRE", "☀️", "#eab308", ["Alegria que contagia o chat.", "O grupo fica leve com você."]],
  ["rankcalmo", "RANK CALMO", "🌊", "#0ea5e9", ["Calma de mar em dia de sol.", "Nada tira você do sério."]],
  ["ranksaudavel", "RANK SAUDÁVEL", "🍎", "#16a34a", ["Saúde de ferro medida pelo Kaizen.", "Disposição o tempo todo."]],
  ["ranksociavel", "RANK SOCIÁVEL", "🥂", "#db2777", ["Sociável com todo o grupo.", "Amigo de quem acabou de chegar."]],
  ["rankfamoso", "RANK FAMOSO", "🌟", "#be185d", ["Fama de celebridade do grupo.", "Todo mundo conhece seu nome."]],
  ["rankbrilhante", "RANK BRILHANTE", "✨", "#facc15", ["Brilho que dispensa filtro.", "Destaque em qualquer conversa."]],
  ["rankglamouroso", "RANK GLAMOUROSO", "💎", "#9333ea", ["Glamour de tapete vermelho.", "Estilo de capa de revista."]],
  ["rankesperto", "RANK ESPERTO", "🧠", "#1d4ed8", ["Esperteza rápida pra tudo.", "Nunca cai na mesma pegadinha."]],
  ["ranksabio", "RANK SÁBIO", "📚", "#854d0e", ["Sabedoria consultada pelo grupo.", "Conselho certo na hora exata."]],
  ["rankgenio", "RANK GÊNIO", "💡", "#0891b2", ["Genialidade em cada ideia.", "Invenção nova toda hora."]],
  ["rankmestre", "RANK MESTRE", "🥋", "#991b1b", ["Mestre em qualquer missão.", "O grupo aprende com você."]],
  ["rankfera", "RANK FERA", "🦁", "#b45309", ["Fera em desempenho no grupo.", "Domínio total do que faz."]],
  ["rankmonstro", "RANK MONSTRO", "👹", "#374151", ["Monstro sagrado do desempenho.", "Nível assustador de qualidade."]],
  ["rankepico", "RANK ÉPICO", "⚔️", "#7c3aed", ["Feitos épicos dignos de filme.", "História sua vira saga."]],
  ["ranksupremo", "RANK SUPREMO", "🔱", "#ca8a04", ["Supremo em qualquer medição.", "Acima de toda régua do grupo."]],
  ["rankabsoluto", "RANK ABSOLUTO", "♛", "#111827", ["Absoluto e sem contestação.", "Domínio completo da situação."]],
  ["ranketerno", "RANK ETERNO", "♾️", "#0f766e", ["Eterno na história do grupo.", "Presença que o tempo não apaga."]],
  ["rankinvisivel", "RANK INVISÍVEL", "👻", "#64748b", ["Some e volta quando quer.", "Presença quase sobrenatural."]],
  ["rankpresente", "RANK PRESENTE", "📍", "#15803d", ["Presente em tudo, sempre.", "Primeiro a chegar no grupo."]],
  ["rankausente", "RANK AUSENTE", "🌫️", "#475569", ["Ausência medida em semanas.", "Some e volta como se nada fosse."]],
  ["rankbarulhento", "RANK BARULHENTO", "📢", "#ea580c", ["Barulho oficial do grupo.", "Volume em nível máximo."]],
  ["rankquieto", "RANK QUIETO", "🤫", "#334155", ["Quietude de quem observa tudo.", "Fala pouco, percebe tudo."]],
  ["rankcurioso", "RANK CURIOSO", "🔍", "#0369a1", ["Curiosidade de detetive.", "Pergunta tudo no grupo."]],
  ["rankatento", "RANK ATENTO", "👀", "#0ea5e9", ["Atenção aos mínimos detalhes.", "Nada escapa de você."]],
  ["rankdistraido", "RANK DISTRAÍDO", "🌀", "#65a30d", ["Distração em outro planeta.", "Cabeça nas nuvens, coração no grupo."]],
  ["rankesquecido", "RANK ESQUECIDO", "🧦", "#57534e", ["Esquece até o que ia dizer.", "O grupo lembra por você."]],
  ["rankorganizado", "RANK ORGANIZADO", "🗂️", "#15803d", ["Organização impecável sempre.", "Tudo no lugar e no prazo."]],
  ["rankbagunceiro", "RANK BAGUNCEIRO", "🎨", "#dc2626", ["Bagunça criativa em estado puro.", "Encontra tudo no caos."]],
  ["rankpontual", "RANK PONTUAL", "⏱️", "#1d4ed8", ["Pontualidade de relógio atômico.", "Chega antes de todo mundo."]],
  ["rankatrasado", "RANK ATRASADO", "🐌", "#b45309", ["Atraso crônico medido pelo Kaizen.", "Chega depois da festa."]],
  ["rankeconomico", "RANK ECONÔMICO", "🏦", "#16a34a", ["Economia nível banco central.", "Cada centavo pensado."]],
  ["rankgastador", "RANK GASTADOR", "💸", "#e11d48", ["Gasta sem olhar o bolso.", "Compra primeiro, pensa depois."]],
  ["rankpoupador", "RANK POUPADOR", "🐷", "#db2777", ["Poupador oficial do grupo.", "Cofrinho sempre cheio."]],
  ["rankinvestidor", "RANK INVESTIDOR", "📈", "#0f766e", ["Investidor de visão de futuro.", "Dinheiro trabalhando por você."]],
  ["rankempresario", "RANK EMPRESÁRIO", "💼", "#92400e", ["Visão de empresário no grupo.", "Oportunidade em cada conversa."]],
  ["rankmilionario", "RANK MILIONÁRIO", "💰", "#ca8a04", ["Milionário da brincadeira do grupo.", "Cofre cheio de respeito."]],
  ["rankpescador", "RANK PESCADOR", "🎣", "#0369a1", ["Pescador de histórias e peixes.", "Paciência de pescador experiente."]],
  ["rankcacador", "RANK CAÇADOR", "🏹", "#166534", ["Caçador de objetivos no grupo.", "Mira certeira em tudo."]],
  ["rankguerreiro", "RANK GUERREIRO", "🛡️", "#991b1b", ["Guerreiro que nunca desiste.", "Batalha qualquer desafio."]],
  ["rankninja", "RANK NINJA", "🥷", "#111827", ["Ninja silencioso e preciso.", "Ninguém vê você chegar."]],
  ["ranksamurai", "RANK SAMURAI", "⚔️", "#7f1d1d", ["Honra de samurai no grupo.", "Palavra dada é lei."]],
  ["rankviking", "RANK VIKING", "🪓", "#475569", ["Espírito viking de conquista.", "Domina qualquer mar do grupo."]],
  ["rankgladiador", "RANK GLADIADOR", "🏛️", "#b45309", ["Gladiador invicto do grupo.", "Vitória é questão de tempo."]],
  ["rankglamour", "RANK GLAMOUR", "💎", "#a21caf", ["Glamour em cada mensagem.", "Estilo digno de capa."]],
];
function hashEstavel(texto) {
  let h = 2166136261;
  const s = String(texto || '');
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0);
}
function defDe(cmd) { return DEFS.find(d => d[0] === cmd) || null; }
function imagem(cmd) {
  const p = path.join(DIR, cmd + '.png');
  try { const b = fs.readFileSync(p); return b && b.length > 1000 ? b : null; } catch { return null; }
}
function posicaoDe(percentual) {
  if (percentual >= 95) return 'LENDA';
  if (percentual >= 80) return 'TOP 1 DO GRUPO';
  if (percentual >= 60) return 'TOP 10 DO GRUPO';
  if (percentual >= 40) return 'MEIO DA TABELA';
  return 'EM ASCENSÃO';
}
function montar(cmd, alvoJid, participante) {
  const def = defDe(cmd);
  if (!def) return null;
  const [nomeCmd, titulo, emoji, , frases] = def;
  const alvo = ident.normalizarJid(alvoJid) || 'desconhecido';
  const percentual = (hashEstavel(nomeCmd + '|' + alvo) % 101);
  const rotulo = ident.rotuloUsuario(alvo, participante);
  const mencao = ident.mencaoDeParticipante(alvo, participante);
  const frase = frases[hashEstavel(alvo + nomeCmd) % frases.length] || FRASES_PADRAO[0];
  const linhas = [
    `「 ${titulo} 」`,
    '',
    `𖦹 ${emoji} Participante : ${mencao}`,
    `𖦹 Posição       : ${posicaoDe(percentual)}`,
    `𖦹 Percentual    : ${percentual}%`,
    `𖦹 ${frase}`
  ];
  return { titulo, emoji, percentual, frase, rotulo, mencao, linhas, mentions: [alvo].filter(j => j && j !== 'desconhecido') };
}
function sortearTop5(cmd, participantes, n = 5, excluirJid = null) {
  const vistos = new Set(); const pool = [];
  for (const part of participantes || []) {
    const jid = ident.normalizarJid(part && (part.id || part.jid || part.lid));
    if (!jid || vistos.has(jid)) continue;
    // Nunca sortear o proprio bot nem quem o chamador excluiu (JID/LID/PN).
    const candidatosBot = [part && part.id, part && part.jid, part && part.lid, part && part.phoneNumber, part && part.pn].filter(Boolean);
    if (excluirJid && candidatosBot.some(c => ident.mesmoUsuario(c, excluirJid))) continue;
    vistos.add(jid);
    const r = montar(cmd, jid, part);
    if (r) pool.push({ jid, participante: part, rotulo: r.rotulo, rotuloImagem: ident.nomeDeParticipante(part) || r.mencao, mencao: r.mencao, percentual: r.percentual, frase: r.frase });
  }
  // Sorteio sem repetir (Fisher-Yates), depois ordena 1º→5º pelo percentual.
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.max(0, n)).sort((a, b) => b.percentual - a.percentual);
}

async function executarRanking(ctx, cmd) {
  const { cartao, enviarComBotoes } = require('./identidade-visual');
  const def = defDe(cmd);
  if (!def) return ctx.reply(cartao('RANKING', ['Ranking não encontrado.']));
  const [, titulo, emoji, corDef, frases] = def;
  const citado = ctx.mentionedJid || ctx.quotedSenderJid || null;
  // Modo individual legado: @menção/resposta (ou fora de grupo) mede 1 pessoa.
  if (citado || !ctx.isGroup) {
    const alvo = citado || ctx.userJid;
    let participante = null;
    if (ctx.isGroup) {
      try { participante = ident.encontrarParticipante(await ctx.sock.groupMetadata(ctx.chatJid).catch(() => null), alvo); } catch {}
    }
    const r = montar(cmd, alvo, participante);
    if (!r) return ctx.reply(cartao('RANKING', ['Ranking não encontrado.']));
    const texto = cartao(r.titulo, r.linhas);
    let img = imagem(cmd);
    if (!img) { try { img = await require('./imagens/gerador').cartaoBrincadeira({ titulo: r.titulo, cor: corDef, percentual: r.percentual, linhas: [`${emoji} ${r.mencao}`, r.frase] }); } catch {} }
    if (img) await ctx.sock.sendMessage(ctx.chatJid, { image: img, caption: texto, mentions: r.mentions }, { quoted: ctx.msg });
    else await ctx.sock.sendMessage(ctx.chatJid, { text: texto, mentions: r.mentions }, { quoted: ctx.msg });
    return r;
  }
  // Modo TOP 5 (pedido do dono): 5 participantes reais e diferentes.
  let meta = null;
  try { meta = await ctx.sock.groupMetadata(ctx.chatJid).catch(() => null); } catch {}
  const participantes = (meta && meta.participants) || [];
  // Elegiveis = participantes reais SEM o proprio bot no pool do TOP 5.
  let botJid = null;
  try { botJid = ctx.sock && ctx.sock.user ? (ctx.sock.user.id || ctx.sock.user.jid) : null; } catch {}
  const elegiveis = participantes.filter(part => {
    if (!botJid) return true;
    return ![part && part.id, part && part.jid, part && part.lid, part && part.phoneNumber, part && part.pn].filter(Boolean).some(c => ident.mesmoUsuario(c, botJid));
  });
  if (elegiveis.length < 5) {
    return ctx.reply(cartao(titulo, [
      `𖦹 ${emoji} Este ranking precisa de pelo menos 5 participantes no grupo.`,
      `𖦹 Participantes elegíveis encontrados: ${elegiveis.length}.`,
      '𖦹 Adicione mais membros e tente de novo.'
    ]));
  }
  const top = sortearTop5(cmd, elegiveis, 5, botJid);
  if (top.length < 5) {
    return ctx.reply(cartao(titulo, ['𖦹 Não foi possível montar o TOP 5 com os participantes disponíveis.']));
  }
  const medalhas = ['1º', '2º', '3º', '4º', '5º'];
  const linhas = [
    `𖦹 ${emoji} TOP 5 sorteado entre participantes reais do grupo.`,
    '',
    ...top.map((it, i) => `𖦹 ${medalhas[i]} ${it.mencao} — ${it.percentual}%`),
    '',
    `𖦹 ${top[0].frase}`,
    '𖦹 Brincadeira fictícia, sem avaliação real.'
  ];
  const mentions = top.map(it => it.jid);
  let imgTop = null;
  try { imgTop = await require('./imagens/gerador').top5({ titulo, cor: corDef, itens: top.map(it => ({ ...it, rotulo: it.rotuloImagem || it.mencao })) }); } catch {}
  if (imgTop) {
    await ctx.sock.sendMessage(ctx.chatJid, { image: imgTop, caption: cartao(titulo, linhas), mentions }, { quoted: ctx.msg });
  } else {
    const img = imagem(cmd);
    const texto = cartao(titulo, linhas);
    if (img) await ctx.sock.sendMessage(ctx.chatJid, { image: img, caption: texto, mentions }, { quoted: ctx.msg });
    else await ctx.sock.sendMessage(ctx.chatJid, { text: texto, mentions }, { quoted: ctx.msg });
  }
  // Botões reais: repetir o sorteio ou voltar às brincadeiras (processador).
  try {
    await enviarComBotoes(ctx.sock, ctx.chatJid, cartao(titulo, ['𖦹 Quer sortear de novo?']), [
      { id: 'brinc:deNovo:' + cmd, text: '🔁 De novo' },
      { id: 'menu:menubrincadeiras', text: '🎮 Brincadeiras' }
    ], { imagem: false });
  } catch {}
  return top;
}
module.exports = { DEFS, defDe, imagem, montar, executarRanking, sortearTop5, hashEstavel, posicaoDe, DIR };
