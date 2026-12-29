'use strict';
/**
 * MOTOR ÚNICO de brincadeiras (ações entre membros + medidores).
 * Regra do dono: medidor SEM menção mede quem chamou; COM @pessoa (ou
 * respondendo à mensagem dela) mede essa pessoa. Ação COM @pessoa mira
 * nela; SEM menção sorteia um participante real diferente do autor.
 * MENÇÃO REAL: todo texto exibido usa @<numero|lid> casando com o JID
 * enviado no array `mentions` — nunca "participante (ID oculto)" nas
 * brincadeiras. Imagens: medidor = gráfico Kaizen com seta (gerador.js
 * #medidor); ação = silhuetas do tema (gerador.js #cena + cenas.js).
 * Se a imagem falhar, cai para texto com menções (nunca trava o bot).
 */
const ident = require('../identidade');
const { cartao, enviarComBotoes } = require('../identidade-visual');
const gerador = require('../imagens/gerador');
const cenas = require('./cenas');

function alvoDe(ctx) {
  return ctx.mentionedJid || ctx.quotedSenderJid || ctx.userJid || null;
}
async function participanteDe(ctx, jid) {
  if (!ctx.isGroup) return null;
  try { return ident.encontrarParticipante(await ctx.sock.groupMetadata(ctx.chatJid).catch(() => null), jid); } catch { return null; }
}
/** Menção real p/ texto: @numero (PN) ou @lid (LID), casando com mentions. */
async function mencaoAlvo(ctx, jid) {
  const p = await participanteDe(ctx, jid);
  return ident.mencaoDeParticipante(jid, p);
}
/** Nome legível p/ desenhar na imagem (nome do grupo ou a própria menção). */
async function nomeAlvo(ctx, jid) {
  const p = await participanteDe(ctx, jid);
  return ident.nomeDeParticipante(p) || ident.mencaoDeParticipante(jid, p);
}
function ehOutraPessoa(ctx, alvo) {
  return Boolean(alvo && ctx.userJid && !ident.mesmoUsuario(alvo, ctx.userJid));
}
function faixa(pct) {
  if (pct >= 90) return 'NÍVEL LENDA';
  if (pct >= 70) return 'MUITO ALTO';
  if (pct >= 45) return 'NA MÉDIA';
  if (pct >= 20) return 'BAIXO';
  return 'QUASE ZERO';
}

/** Medidor individual: 0–100%, gráfico com seta + frase por faixa/tema. */
async function executarMedidor(ctx, def) {
  const alvo = alvoDe(ctx);
  const mencao = await mencaoAlvo(ctx, alvo);
  const nomeImg = await nomeAlvo(ctx, alvo);
  const pct = Math.floor(Math.random() * 101); // 0–100 inclusive
  let frasesFaixa = def.frasesFaixa || null;
  if (!frasesFaixa) { try { frasesFaixa = require('./medidores').FRASES_FAIXA || {}; } catch { frasesFaixa = {}; } }
  const poolFrases = [...(def.frases || []), ...(def.frases || []), ...((frasesFaixa && frasesFaixa[faixa(pct)]) || [])];
  const frase = poolFrases.length ? poolFrases[Math.floor(Math.random() * poolFrases.length)] : 'Resultado registrado pelo Kaizen.';
  const titulo = def.titulo;
  const setaTxt = pct >= 50 ? '▲ subindo' : '▼ descendo';
  const linhas = [
    `𖦹 Participante : ${mencao}`,
    `𖦹 Resultado    : ${pct}% (${faixa(pct)} ${setaTxt})`,
    `𖦹 ${frase}`,
    '𖦹 Brincadeira fictícia, sem avaliação real.'
  ];
  const mentions = alvo ? [ident.normalizarJid(alvo) || alvo] : [];
  let img = null;
  try {
    img = await gerador.medidor({
      titulo: 'MEDIDOR KAIZEN — ' + String(titulo || '').replace(/^MEDIDOR DE\s*/i, ''),
      participante: nomeImg, percentual: pct, faixa: faixa(pct) + ' (' + setaTxt + ')', frase, cor: def.cor
    });
  } catch {}
  if (img) {
    await ctx.sock.sendMessage(ctx.chatJid, { image: img, caption: cartao(titulo, linhas), mentions }, { quoted: ctx.msg });
  } else {
    await ctx.sock.sendMessage(ctx.chatJid, { text: cartao(titulo, linhas), mentions }, { quoted: ctx.msg });
  }
  await enviarResultadoComBotoes(ctx, cartao(titulo, ['𖦹 Quer medir de novo?']), def.comando || '');
  return { percentual: pct, frase, mencao, rotulo: mencao };
}

/** Ação entre membros: autor + parceiro reais (sem repetir), silhueta do tema. */
async function executarAcao(ctx, def) {
  const autor = ctx.userJid;
  const mencaoAutor = await mencaoAlvo(ctx, autor);
  const nomeAutor = await nomeAlvo(ctx, autor);
  let parceiro = ctx.mentionedJid || ctx.quotedSenderJid || null;
  if (parceiro && ident.mesmoUsuario(parceiro, autor)) parceiro = null;
  if (ctx.isGroup && !parceiro) {
    try {
      const meta = await ctx.sock.groupMetadata(ctx.chatJid).catch(() => null);
      let botJid = null;
      try { botJid = ctx.sock && ctx.sock.user ? (ctx.sock.user.id || ctx.sock.user.jid) : null; } catch {}
      const pool = ((meta && meta.participants) || [])
        .map(p => ident.normalizarJid(p.id || p.jid || p.lid || p.phoneNumber)).filter(Boolean)
        .filter(j => !ident.mesmoUsuario(j, autor))
        .filter(j => !botJid || !ident.mesmoUsuario(j, botJid));
      const unicos = [...new Set(pool)];
      if (unicos.length) parceiro = unicos[Math.floor(Math.random() * unicos.length)];
    } catch {}
  }
  const mencaoParceiro = parceiro ? await mencaoAlvo(ctx, parceiro) : null;
  const nomeParceiro = parceiro ? await nomeAlvo(ctx, parceiro) : 'o grupo';
  const frase = (def.frases && def.frases.length) ? def.frases[Math.floor(Math.random() * def.frases.length)] : 'Interação registrada pelo Kaizen.';
  const alvoTxt = mencaoParceiro || 'o grupo';
  const linhas = [
    `𖦹 ${mencaoAutor} ${frase} ${alvoTxt}.`,
    '𖦹 Brincadeira entre membros — fictícia.'
  ];
  const mentions = [autor, parceiro].map(j => ident.normalizarJid(j) || j).filter(Boolean);
  const titulo = def.titulo;
  const tema = def.cena || cenas.temaDe((def.comando || '') + ' ' + (titulo || '') + ' ' + frase);
  let img = null;
  try {
    img = await gerador.cena({
      titulo, autor: nomeAutor, parceiro: nomeParceiro, frase, cor: def.cor,
      desenho: cenas.desenhoCena(tema, def.cor)
    });
  } catch {}
  if (img) {
    await ctx.sock.sendMessage(ctx.chatJid, { image: img, caption: cartao(titulo, linhas), mentions }, { quoted: ctx.msg });
  } else {
    await ctx.sock.sendMessage(ctx.chatJid, { text: cartao(titulo, linhas), mentions }, { quoted: ctx.msg });
  }
  await enviarResultadoComBotoes(ctx, cartao(titulo, ['𖦹 Quer brincar de novo?']), def.comando || '');
  return { autor: mencaoAutor, parceiro: mencaoParceiro, frase, mencaoAutor, mencaoParceiro };
}

/** Botões "De novo" + "Menu Brincadeiras" (ids reais, roteados no processador). */
async function enviarResultadoComBotoes(ctx, texto, comando) {
  return enviarComBotoes(ctx.sock, ctx.chatJid, texto, [
    { id: 'brinc:deNovo:' + comando, text: '🔁 De novo' },
    { id: 'menu:menubrincadeiras', text: '🎮 Brincadeiras' }
  ], { imagem: false });
}

module.exports = { alvoDe, mencaoAlvo, nomeAlvo, participanteDe, ehOutraPessoa, faixa, executarMedidor, executarAcao, enviarResultadoComBotoes };
