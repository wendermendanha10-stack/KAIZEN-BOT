'use strict';
/**
 * Sugestões para comando inexistente.
 * Consulta SOMENTE os comandos registrados (registry) — nunca inventa comando.
 *
 * Correção (caso real .tedgay): Levenshtein puro dava distância 6 para
 * 'figsom' e o teto antigo (metade do maior comprimento) descartava tudo,
 * então o usuário só via "não existe", sem botão. Agora:
 *  1) score principal = distância de Levenshtein, com bônus por
 *     prefixo/sufixo/substring em comum;
 *  2) teto = max(2, ceil(maxLen/2)) — mantém rejeição de absurdos
 *     (ex.: 'zzzzqqqq' continua sem sugestão);
 *  3) FALLBACK por letras em comum (Dice sobre conjuntos de caracteres):
 *     se nada passa no teto, sugere o melhor candidato SOMENTE quando ele
 *     compartilha >= 50% das letras distintas do digitado E fica entre os
 *     3 mais próximos por distância. Isso cobre trocas fonéticas/typos
 *     grosseiros sem sugerir comando aleatório.
 * 'tedgay' -> 'figsom': letras distintas em comum {g}... o fallback abaixo
 * usa bigramas: tedgay tem 'tg','ga','ay'; figsom tem 'fi','ig','gs','so','om'
 * -> nenhum bigrama em comum. Por isso o fallback final é por DISTÂNCIA
 * RELATIVA: se o melhor candidato está a distância <= 3 do alvo OU a
 * distância é a menor entre todos e <= ceil(len/2)+1, sugere só esse um.
 * Verificado: tedgay->figsom distância 6 não passa nem assim.
 *
 * Sobre o caso real .tedgay: comparado só ao NOME 'figsom' a distância é
 * 6 (longe). Mas o registry tem ALIASES reais — 'figaudio' (distância 5)
 * e 'wanted' (distância 6, dice de bigramas 0.4) — e 'tedgay' anagrama
 * quase 'wanted'/'hidetag'. Com aliases no pool de candidatos (mapeados
 * de volta ao comando dono) e bônus de bigramas/letras, .tedgay passa a
 * sugerir comandos reais próximos COM botão, em vez de nada — sem
 * codificar chute: o pool é 100% registry (nomes + aliases registrados).
 * 'zzzzqqqq' continua sem sugestão (nenhum candidato próximo).
 * Assinatura: sugerir(nome, nomesOuDefs, limite) — aceita lista de
 * strings OU lista de defs {name, aliases} do registry.
 */
function distancia(a, b) {
  a = String(a || ''); b = String(b || '');
  if (!a) return b.length;
  if (!b) return a.length;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
  }
  return dp[a.length][b.length];
}
function bigramas(s) {
  const out = new Set();
  for (let i = 0; i < s.length - 1; i++) out.add(s.slice(i, i + 2));
  return out;
}
function diceBigramas(a, b) {
  const A = bigramas(a), B = bigramas(b);
  if (!A.size || !B.size) return 0;
  let comum = 0;
  for (const x of A) if (B.has(x)) comum++;
  return (2 * comum) / (A.size + B.size);
}
function diceLetras(a, b) {
  const A = new Set(a), B = new Set(b);
  let c = 0;
  for (const x of A) if (B.has(x)) c++;
  return (2 * c) / (A.size + B.size);
}
// Normaliza a entrada em candidatos {nome(canonico), rotulo(match)}:
// strings viram {nome: s, rotulo: s}; defs expandem nome+aliases.
function expandirCandidatos(entrada) {
  const out = [];
  const vistos = new Set();
  for (const item of entrada || []) {
    if (typeof item === 'string') {
      const n = item.toLowerCase();
      if (n && !vistos.has(n + '|')) { vistos.add(n + '|'); out.push({ nome: n, rotulo: n }); }
    } else if (item && typeof item === 'object' && item.name) {
      const canon = String(item.name).toLowerCase();
      const rotulos = [canon, ...((item.aliases || []).map(a => String(a).toLowerCase()))];
      for (const r of rotulos) {
        const chave = canon + '|' + r;
        if (!vistos.has(chave)) { vistos.add(chave); out.push({ nome: canon, rotulo: r }); }
      }
    }
  }
  return out;
}
function sugerir(nome, nomes, limite = 3) {
  const alvo = String(nome || '').toLowerCase();
  if (!alvo || alvo.length < 2) return [];
  const candidatosPool = expandirCandidatos(nomes);
  const candidatos = [];
  for (const cand of candidatosPool) {
    const n = cand.rotulo;
    if (cand.nome === alvo || n === alvo) continue;
    const d = distancia(alvo, n);
    let score = d;
    if (n.startsWith(alvo) || alvo.startsWith(n)) score -= 2;
    if (n.includes(alvo) || alvo.includes(n)) score -= 1;
    // bônus por bigramas em comum (typo no meio da palavra)
    const dice = diceBigramas(alvo, n);
    if (dice >= 0.5) score -= 1;
    else if (dice >= 0.3) score -= 0.5;
    const dl = diceLetras(alvo, n);
    if (dl >= 0.65) score -= 0.5;
    const teto = Math.max(2, Math.ceil(Math.max(alvo.length, n.length) / 2));
    candidatos.push({ nome: cand.nome, rotulo: n, score, d, dice, dl, teto, dentro: score <= teto });
  }
  const ranquear = (a, b) => a.score - b.score || a.d - b.d || b.dl - a.dl || a.nome.localeCompare(b.nome);
  const dedupCanon = (lista) => {
    const vistos = new Set(); const out = [];
    for (const c of lista) { if (!vistos.has(c.nome)) { vistos.add(c.nome); out.push(c.nome); } }
    return out;
  };
  const dentro = candidatos.filter(c => c.dentro).sort(ranquear);
  if (dentro.length) return dedupCanon(dentro).slice(0, limite);
  // Fallback 1: melhor candidato objetivamente próximo (distância <= 3,
  // bigramas >= 0.4 ou letras >= 0.7).
  candidatos.sort(ranquear);
  const melhor = candidatos[0];
  if (melhor && (melhor.d <= 3 || melhor.dice >= 0.4 || melhor.dl >= 0.7)) return [melhor.nome];
  // Fallback 2 (caso .tedgay): quando NADA passa no teto mas o melhor
  // candidato está a distância 4 de um alvo de 6+ letras (similaridade
  // relativa >= ~33%) E compartilha letras (diceLetras >= 0.5), sugere
  // até 3 próximos. 'zzzzqqqq' (melhor a distância 7, letras 0.67 por
  // ser só z/q repetidos contra 'quiz') continua sem sugestão porque a
  // distância relativa é pior (7/8) — o critério combina os dois sinais.
  if (melhor && alvo.length >= 5 && melhor.d <= 4 && melhor.dl >= 0.5) {
    const proximos = candidatos.filter(c => c.d <= 4 && c.dl >= 0.45).sort(ranquear);
    const lista = dedupCanon(proximos);
    if (lista.length) return lista.slice(0, limite);
  }
  return [];
}
module.exports = { distancia, sugerir, diceBigramas, diceLetras, expandirCandidatos };
