'use strict';
/**
 * CENAS SVG das ações entre membros — duas silhuetas + elemento do tema
 * (coração no beijo, explosão no soco, presente, troféu, notas musicais...).
 * Desenho vetorial simples (formas básicas) renderizado pelo sharp via
 * sistema/imagens/gerador.js#cena. Sem rede e sem arquivos externos.
 */
function corValida(c, padrao) {
  return /^#[0-9a-fA-F]{6}$/.test(String(c || '')) ? String(c) : padrao;
}
function pessoa(cx, opts = {}) {
  const corpo = opts.corpo || '#475569';
  const pele = opts.pele || '#94a3b8';
  const braco = opts.braco || '';
  return (
    `<circle cx="${cx}" cy="272" r="37" fill="${pele}"/>` +
    `<path d="M ${cx - 54} 468 L ${cx - 54} 352 Q ${cx - 54} 306 ${cx} 306 Q ${cx + 54} 306 ${cx + 54} 352 L ${cx + 54} 468 Z" fill="${corpo}"/>` +
    `<rect x="${cx - 40}" y="468" width="30" height="62" rx="10" fill="${corpo}"/>` +
    `<rect x="${cx + 10}" y="468" width="30" height="62" rx="10" fill="${corpo}"/>` +
    braco
  );
}
function bracoPara(x1, y1, x2, y2, cor = '#475569') {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${cor}" stroke-width="21" stroke-linecap="round"/>` +
    `<circle cx="${x2}" cy="${y2}" r="13" fill="#94a3b8"/>`;
}
function coracao(cx, cy, s, cor) {
  // Coração clássico: dois lóbulos no topo e ponta embaixo (centro = meio).
  return `<path d="M ${cx} ${cy + s * 0.42} C ${cx - s * 0.85} ${cy - s * 0.05} ${cx - s * 0.62} ${cy - s * 0.62} ${cx - s * 0.28} ${cy - s * 0.62} C ${cx - s * 0.08} ${cy - s * 0.62} ${cx} ${cy - s * 0.45} ${cx} ${cy - s * 0.28} C ${cx} ${cy - s * 0.45} ${cx + s * 0.08} ${cy - s * 0.62} ${cx + s * 0.28} ${cy - s * 0.62} C ${cx + s * 0.62} ${cy - s * 0.62} ${cx + s * 0.85} ${cy - s * 0.05} ${cx} ${cy + s * 0.42} Z" fill="${cor}"/>`;
}
function estrela(cx, cy, r, cor) {
  let pts = '';
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    pts += `${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)} `;
  }
  return `<polygon points="${pts}" fill="${cor}"/>`;
}
function explosao(cx, cy, cor) {
  const pontos = [];
  for (let i = 0; i < 12; i++) {
    const rad = i % 2 === 0 ? 74 : 38;
    const a = (Math.PI / 6) * i;
    pontos.push(`${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`);
  }
  return `<polygon points="${pontos.join(' ')}" fill="#facc15" stroke="${cor}" stroke-width="5"/>` +
    `<text x="${cx}" y="${cy + 12}" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="34" font-weight="bold" fill="#111827">POW!</text>`;
}
function nota(cx, cy, cor, s = 1) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${15 * s}" ry="${11 * s}" fill="${cor}"/>` +
    `<rect x="${cx + 12 * s}" y="${cy - 52 * s}" width="${5 * s}" height="${52 * s}" fill="${cor}"/>` +
    `<path d="M ${cx + 12 * s} ${cy - 52 * s} Q ${cx + 34 * s} ${cy - 44 * s} ${cx + 30 * s} ${cy - 22 * s} Q ${cx + 22 * s} ${cy - 38 * s} ${cx + 12 * s} ${cy - 36 * s} Z" fill="${cor}"/>`;
}
function balao(cx, cy, texto, cor) {
  return `<rect x="${cx - 78}" y="${cy - 42}" width="156" height="62" rx="20" fill="#f8fafc"/>` +
    `<polygon points="${cx - 30},${cy + 18} ${cx - 6},${cy + 18} ${cx - 22},${cy + 44}" fill="#f8fafc"/>` +
    `<text x="${cx}" y="${cy + 2}" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="30" font-weight="bold" fill="${cor}">${texto}</text>`;
}
function desenhoCena(temaBruto, corBruta) {
  const tema = String(temaBruto || 'generico').toLowerCase();
  const cor = corValida(corBruta, '#e11d48');
  const perto = ['beijo', 'abraco', 'carinho', 'consolar', 'agradecer'].includes(tema);
  const muitoPerto = ['beijo', 'carinho'].includes(tema);
  const lx = muitoPerto ? 438 : (perto ? 415 : 325);
  const rx = muitoPerto ? 562 : (perto ? 585 : 675);
  const fundo = `<circle cx="500" cy="345" r="215" fill="${cor}" opacity="0.14"/>` +
    `<ellipse cx="500" cy="532" rx="330" ry="20" fill="#1e293b"/>`;
  let bEsq = '', bDir = '', centro = '';
  if (tema === 'beijo' || tema === 'carinho') {
    centro = coracao(500, 255, 90, '#e11d48') + coracao(452, 205, 34, '#f472b6') + coracao(550, 200, 28, '#fb7185');
    bEsq = bracoPara(lx + 48, 350, 470, 410);
    bDir = bracoPara(rx - 48, 350, 530, 410);
  } else if (tema === 'abraco') {
    centro = coracao(500, 300, 64, '#ec4899');
    bEsq = bracoPara(lx + 48, 345, 545, 360);
    bDir = bracoPara(rx - 48, 345, 455, 360);
  } else if (tema === 'soco') {
    centro = explosao(500, 315, cor);
    bEsq = bracoPara(lx + 50, 340, 452, 318);
    bDir = bracoPara(rx - 48, 350, rx - 95, 400);
  } else if (tema === 'tapa') {
    centro = estrela(500, 300, 62, '#facc15') + estrela(500, 300, 30, '#f97316');
    bEsq = bracoPara(lx + 50, 335, 458, 298);
  } else if (tema === 'presente') {
    centro = `<rect x="452" y="400" width="96" height="78" rx="10" fill="${cor}"/>` +
      `<rect x="440" y="378" width="120" height="30" rx="10" fill="#f8fafc"/>` +
      `<rect x="492" y="378" width="16" height="100" fill="#facc15"/>` +
      `<circle cx="478" cy="366" r="15" fill="none" stroke="#facc15" stroke-width="7"/>` +
      `<circle cx="522" cy="366" r="15" fill="none" stroke="#facc15" stroke-width="7"/>`;
    bEsq = bracoPara(lx + 48, 355, 462, 425);
    bDir = bracoPara(rx - 48, 355, 538, 425);
  } else if (tema === 'elogio' || tema === 'homenagear') {
    centro = estrela(500, 215, 54, '#facc15') + estrela(rx, 205, 34, '#facc15');
    bEsq = bracoPara(lx + 48, 350, lx + 105, 300);
  } else if (tema === 'duelo' || tema === 'competir') {
    centro = `<line x1="438" y1="245" x2="562" y2="395" stroke="#cbd5e1" stroke-width="12" stroke-linecap="round"/>` +
      `<line x1="562" y1="245" x2="438" y2="395" stroke="#cbd5e1" stroke-width="12" stroke-linecap="round"/>` +
      `<circle cx="452" cy="382" r="14" fill="#facc15"/><circle cx="548" cy="382" r="14" fill="#facc15"/>` +
      (tema === 'competir' ? `<path d="M 468 250 L 532 250 L 522 300 Q 500 318 478 300 Z" fill="#facc15"/><rect x="492" y="316" width="16" height="26" fill="#facc15"/><rect x="466" y="340" width="68" height="14" rx="6" fill="#ca8a04"/>` : '');
    bEsq = bracoPara(lx + 48, 350, 455, 385);
    bDir = bracoPara(rx - 48, 350, 545, 385);
  } else if (tema === 'convite') {
    centro = `<rect x="448" y="330" width="104" height="70" rx="10" fill="#f8fafc"/>` +
      `<polyline points="448,338 500,378 552,338" fill="none" stroke="${cor}" stroke-width="8"/>` + coracao(500, 300, 36, cor);
    bEsq = bracoPara(lx + 48, 350, 462, 380);
  } else if (tema === 'provocar') {
    centro = balao(500, 265, '!', cor) + balao(500, 345, 'HA!', '#7c3aed');
  } else if (tema === 'trollar') {
    centro = balao(500, 280, 'HAHA!', '#7c3aed') + estrela(560, 200, 30, '#facc15');
  } else if (tema === 'cantar' || tema === 'dancar') {
    centro = nota(468, 320, cor, 1.2) + nota(535, 285, cor, 0.95) + nota(500, 360, '#facc15', 0.8);
    if (tema === 'dancar') centro += `<path d="M ${lx - 70} 470 Q ${lx} 420 ${lx + 60} 470" fill="none" stroke="${cor}" stroke-width="7"/>` +
      `<path d="M ${rx - 60} 470 Q ${rx} 420 ${rx + 70} 470" fill="none" stroke="${cor}" stroke-width="7"/>`;
  } else if (tema === 'comer') {
    centro = `<ellipse cx="500" cy="425" rx="72" ry="24" fill="#f8fafc"/>` +
      `<ellipse cx="500" cy="418" rx="48" ry="15" fill="${cor}"/>` +
      `<line x1="440" y1="395" x2="440" y2="440" stroke="#cbd5e1" stroke-width="6"/><line x1="560" y1="395" x2="560" y2="440" stroke="#cbd5e1" stroke-width="6"/>`;
    bEsq = bracoPara(lx + 48, 355, 455, 415);
    bDir = bracoPara(rx - 48, 355, 545, 415);
  } else if (tema === 'beber') {
    centro = `<path d="M 468 380 L 532 380 L 522 455 Q 500 468 478 455 Z" fill="#38bdf8"/>` +
      `<line x1="512" y1="382" x2="538" y2="335" stroke="#f472b6" stroke-width="9" stroke-linecap="round"/>`;
    bEsq = bracoPara(lx + 48, 355, 470, 410);
  } else if (tema === 'dormir') {
    centro = `<text x="500" y="300" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="64" font-weight="bold" fill="#94a3b8">Z z z</text>`;
  } else if (tema === 'chorar') {
    centro = `<path d="M ${lx + 30} 250 Q ${lx + 48} 285 ${lx + 30} 305 Q ${lx + 12} 285 ${lx + 30} 250 Z" fill="#38bdf8"/>` +
      `<path d="M ${rx - 30} 250 Q ${rx - 12} 285 ${rx - 30} 305 Q ${rx - 48} 285 ${rx - 30} 250 Z" fill="#38bdf8"/>`;
  } else if (tema === 'correr' || tema === 'pular') {
    centro = tema === 'correr'
      ? `<line x1="120" y1="330" x2="235" y2="330" stroke="${cor}" stroke-width="10" stroke-linecap="round"/><line x1="100" y1="375" x2="225" y2="375" stroke="${cor}" stroke-width="10" stroke-linecap="round"/><line x1="130" y1="420" x2="235" y2="420" stroke="${cor}" stroke-width="10" stroke-linecap="round"/>`
      : `<path d="M ${lx - 80} 505 Q ${lx} 455 ${lx + 80} 505" fill="none" stroke="${cor}" stroke-width="8"/><path d="M ${rx - 80} 505 Q ${rx} 455 ${rx + 80} 505" fill="none" stroke="${cor}" stroke-width="8"/>`;
    bEsq = bracoPara(lx + 48, 345, lx + 95, 300);
    bDir = bracoPara(rx - 48, 345, rx - 95, 300);
  } else if (tema === 'rir') {
    centro = balao(500, 270, 'HAHA!', cor);
  } else if (tema === 'consolar') {
    centro = coracao(500, 330, 52, '#38bdf8');
    bEsq = bracoPara(lx + 48, 350, rx - 60, 335);
  } else if (tema === 'animar' || tema === 'incentivar') {
    centro = estrela(500, 270, 66, '#facc15') + `<polygon points="500,150 522,205 500,185 478,205" fill="#22c55e"/>`;
    bEsq = bracoPara(lx + 48, 345, lx + 100, 290);
    bDir = bracoPara(rx - 48, 345, rx - 100, 290);
  } else if (tema === 'agradecer') {
    centro = coracao(500, 320, 62, cor);
    bEsq = bracoPara(lx + 48, 355, 478, 390);
    bDir = bracoPara(rx - 48, 355, 522, 390);
  } else if (tema === 'aplaudir') {
    centro = `<path d="M 452 330 Q 500 290 548 330" fill="none" stroke="${cor}" stroke-width="10" stroke-linecap="round"/>` +
      `<path d="M 452 375 Q 500 335 548 375" fill="none" stroke="${cor}" stroke-width="10" stroke-linecap="round"/>`;
    bEsq = bracoPara(lx + 48, 350, 460, 355);
    bDir = bracoPara(rx - 48, 350, 540, 355);
  } else if (tema === 'desafiar') {
    centro = `<polygon points="515,205 465,330 500,330 475,425 545,295 508,295" fill="#facc15" stroke="#f97316" stroke-width="4"/>`;
  } else if (tema === 'dupla') {
    centro = `<circle cx="472" cy="330" r="46" fill="none" stroke="${cor}" stroke-width="11"/>` +
      `<circle cx="528" cy="330" r="46" fill="none" stroke="#38bdf8" stroke-width="11"/>`;
    bEsq = bracoPara(lx + 48, 355, 465, 365);
    bDir = bracoPara(rx - 48, 355, 535, 365);
  } else if (tema === 'saudacao') {
    centro = `<path d="M ${rx - 95} 250 Q ${rx - 130} 285 ${rx - 95} 320" fill="none" stroke="${cor}" stroke-width="8"/>` +
      `<path d="M ${rx - 70} 240 Q ${rx - 100} 280 ${rx - 70} 320" fill="none" stroke="${cor}" stroke-width="8"/>`;
    bDir = bracoPara(rx - 48, 345, rx - 85, 270);
  } else {
    centro = estrela(500, 300, 58, cor) + coracao(500, 300, 30, '#f8fafc');
  }
  return fundo + pessoa(lx, { braco: bEsq }) + pessoa(rx, { braco: bDir }) + centro;
}
/** Deduz o tema pelo nome/título do comando (legados e defs sem `cena`). */
function temaDe(texto) {
  const t = String(texto || '').toLowerCase();
  const regras = [
    [/beij/, 'beijo'], [/abrac|abraç/, 'abraco'], [/soco/, 'soco'], [/tapa|tapinha/, 'tapa'],
    [/presente|flor/, 'presente'], [/elogio|homenage|compliment/, 'elogio'],
    [/duelo|disputa|debate|aposta/, 'duelo'], [/compet|corrida/, 'competir'],
    [/convite|convida|chama|resenha/, 'convite'], [/provoc|zoei/, 'provocar'],
    [/troll|pegadinha/, 'trollar'], [/cantar|canta/, 'cantar'], [/danc|dança/, 'dancar'],
    [/comer|comida/, 'comer'], [/beber/, 'beber'], [/dormir|sono/, 'dormir'],
    [/chorar|choro/, 'chorar'], [/correr|corrida/, 'correr'], [/pular|pulo/, 'pular'],
    [/rir|risada/, 'rir'], [/consol/, 'consolar'], [/animar|animação/, 'animar'],
    [/agradec/, 'agradecer'], [/aplaud/, 'aplaudir'], [/desafi/, 'desafiar'],
    [/dupla|parceir|partner/, 'dupla'], [/incentiv/, 'incentivar'],
    [/sauda|cumpriment|aperto/, 'saudacao'], [/carinh|cafune|massagem|cantada|paquer|flerte/, 'carinho'],
    [/medalha|trofeu|troféu/, 'homenagear']
  ];
  for (const [re, tema] of regras) if (re.test(t)) return tema;
  return 'generico';
}
module.exports = { desenhoCena, temaDe, pessoa, coracao, estrela };
