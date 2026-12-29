'use strict';
/**
 * GERADOR DE IMAGENS REUTILIZÁVEL (sharp — já declarado no package.json).
 * Um único mecanismo para medidores, ações, rankings TOP 5, minigames
 * (tabuleiro da velha) e boas-vindas. Sempre devolve Buffer PNG ou null:
 * quem chama cai para texto quando a imagem falha (nunca trava o bot).
 * Sem rede, sem dependência nova, sem cache em disco (só memória curta).
 */
let sharp = null;
try { sharp = require('sharp'); } catch { sharp = null; }

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').slice(0, 600);
}
function corValida(c, padrao) {
  return /^#[0-9a-fA-F]{6}$/.test(String(c || '')) ? String(c) : padrao;
}
function cortar(texto, max) {
  const t = String(texto || '').trim();
  return t.length > max ? t.slice(0, max - 1) + '…' : t;
}

/** Cartão genérico Kaizen: título, linhas e percentual opcional (barra). */
async function cartaoBrincadeira({ titulo, linhas, percentual, cor } = {}) {
  if (!sharp) return null;
  try {
    const W = 900, H = 520, c = corValida(cor, '#0ea5e9');
    const linhasSvg = (linhas || []).slice(0, 8).map((l, i) =>
      `<text x="70" y="${215 + i * 42}" font-family="DejaVu Sans, sans-serif" font-size="30" fill="#f1f5f9">${esc(cortar(l, 52))}</text>`).join('');
    const pct = (percentual == null) ? null : Math.max(0, Math.min(100, Number(percentual) || 0));
    const barra = pct == null ? '' :
      `<rect x="70" y="430" width="760" height="26" rx="13" fill="#1e293b"/>` +
      `<rect x="70" y="430" width="${Math.round(760 * pct / 100)}" height="26" rx="13" fill="${c}"/>` +
      `<text x="830" y="452" text-anchor="end" font-family="DejaVu Sans, sans-serif" font-size="26" font-weight="bold" fill="#ffffff">${pct}%</text>`;
    const svg =
`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
<rect width="${W}" height="${H}" rx="28" fill="#0f172a"/>
<rect width="${W}" height="10" fill="${c}"/>
<text x="70" y="95" font-family="DejaVu Sans, sans-serif" font-size="44" font-weight="bold" fill="#ffffff">${esc(cortar(titulo || 'KAIZEN', 34))}</text>
<text x="70" y="140" font-family="DejaVu Sans, sans-serif" font-size="24" fill="#94a3b8">『 改 善 』 K A I Z E N</text>
${linhasSvg}
${barra}
<text x="70" y="495" font-family="DejaVu Sans, sans-serif" font-size="22" fill="#64748b">Brincadeira do grupo — resultado fictício</text>
</svg>`;
    return await sharp(Buffer.from(svg)).png().toBuffer();
  } catch { return null; }
}

/** MEDIDOR KAIZEN: gráfico de barras + linha/área e seta subindo (>=50%)
 *  ou descendo (<50%) conforme o percentual. Barra principal + % grande. */
async function medidor({ titulo, participante, percentual, faixa, frase, cor } = {}) {
  if (!sharp) return null;
  try {
    const W = 1000, H = 680, c = corValida(cor, '#0ea5e9');
    const pct = Math.max(0, Math.min(100, Number(percentual) || 0));
    const sobe = pct >= 50;
    // Série fictícia de 7 pontos terminando no percentual medido.
    const pts = [];
    let v = Math.max(4, Math.min(96, pct + (sobe ? -34 : 30)));
    for (let i = 0; i < 6; i++) {
      pts.push(v);
      v += (pct - v) / (6 - i) * 0.55 + (sobe ? 4 : -4);
      v = Math.max(3, Math.min(97, v));
    }
    pts.push(pct);
    const gx = 80, gy = 250, gw = 560, gh = 250;
    const px = i => gx + (gw * i) / 6;
    const py = val => gy + gh - (gh * val) / 100;
    const linha = pts.map((val, i) => `${i === 0 ? 'M' : 'L'}${px(i).toFixed(1)},${py(val).toFixed(1)}`).join(' ');
    const area = linha + ` L${px(6).toFixed(1)},${gy + gh} L${gx},${gy + gh} Z`;
    const barras = pts.map((val, i) => {
      const bw = 46, bx = px(i) - bw / 2, bh = (gh * val) / 100;
      return `<rect x="${bx.toFixed(1)}" y="${(gy + gh - bh).toFixed(1)}" width="${bw}" height="${bh.toFixed(1)}" rx="8" fill="${i === 6 ? c : '#1e293b'}"/>`;
    }).join('');
    const setaCor = sobe ? '#22c55e' : '#ef4444';
    const seta = sobe
      ? `<path d="M ${px(5) - 10} ${py(pts[5]) + 26} L ${px(6) + 26} ${py(pct) - 26} L ${px(6) - 2} ${py(pct) - 34} L ${px(6) + 34} ${py(pct) - 34} L ${px(6) + 34} ${py(pct) + 2} Z" fill="${setaCor}"/>`
      : `<path d="M ${px(5) - 10} ${py(pts[5]) - 26} L ${px(6) + 26} ${py(pct) + 26} L ${px(6) - 2} ${py(pct) + 34} L ${px(6) + 34} ${py(pct) + 34} L ${px(6) + 34} ${py(pct) - 2} Z" fill="${setaCor}"/>`;
    const grade = [0, 25, 50, 75, 100].map(g =>
      `<line x1="${gx}" y1="${py(g)}" x2="${gx + gw}" y2="${py(g)}" stroke="#1e293b" stroke-width="2"/>` +
      `<text x="${gx - 12}" y="${py(g) + 7}" text-anchor="end" font-family="DejaVu Sans, sans-serif" font-size="19" fill="#64748b">${g}%</text>`).join('');
    const svg =
`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
<rect width="${W}" height="${H}" rx="28" fill="#0f172a"/>
<rect width="${W}" height="10" fill="${c}"/>
<text x="60" y="82" font-family="DejaVu Sans, sans-serif" font-size="42" font-weight="bold" fill="#ffffff">${esc(cortar(titulo || 'MEDIDOR KAIZEN', 36))}</text>
<text x="60" y="124" font-family="DejaVu Sans, sans-serif" font-size="24" fill="#94a3b8">『 改 善 』 K A I Z E N — MEDIDOR DO GRUPO</text>
<text x="60" y="176" font-family="DejaVu Sans, sans-serif" font-size="30" fill="#f1f5f9">${esc(cortar(participante || 'Participante', 40))}</text>
${grade}
<path d="${area}" fill="${c}" opacity="0.18"/>
${barras}
<path d="${linha}" fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>
<circle cx="730" cy="330" r="108" fill="#1e293b"/>
<circle cx="730" cy="330" r="108" fill="none" stroke="${c}" stroke-width="8"/>
<text x="730" y="330" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="62" font-weight="bold" fill="#ffffff">${pct}%</text>
<text x="730" y="378" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="24" font-weight="bold" fill="${setaCor}">${sobe ? '▲ SUBINDO' : '▼ DESCENDO'}</text>
${seta}
<text x="60" y="548" font-family="DejaVu Sans, sans-serif" font-size="27" fill="#f1f5f9">${esc(cortar(faixa || '', 34))}</text>
<text x="60" y="592" font-family="DejaVu Sans, sans-serif" font-size="25" fill="#94a3b8">${esc(cortar(frase || '', 62))}</text>
<text x="60" y="640" font-family="DejaVu Sans, sans-serif" font-size="20" fill="#64748b">Brincadeira do grupo — resultado fictício</text>
</svg>`;
    return await sharp(Buffer.from(svg)).png().toBuffer();
  } catch { return null; }
}

/** CENA de ação entre membros: silhuetas SVG por tema (beijo, abraço,
 *  soco, tapa, presente...) + nomes dos dois participantes e a frase.
 *  `cena` = chave do tema (sistema/brincadeiras/cenas.js resolve o desenho). */
async function cena({ titulo, autor, parceiro, frase, cor, desenho } = {}) {
  if (!sharp || !desenho) return null;
  try {
    const W = 1000, H = 640, c = corValida(cor, '#e11d48');
    const svg =
`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
<rect width="${W}" height="${H}" rx="28" fill="#0f172a"/>
<rect width="${W}" height="10" fill="${c}"/>
<text x="60" y="82" font-family="DejaVu Sans, sans-serif" font-size="42" font-weight="bold" fill="#ffffff">${esc(cortar(titulo || 'AÇÃO DO GRUPO', 36))}</text>
<text x="60" y="124" font-family="DejaVu Sans, sans-serif" font-size="24" fill="#94a3b8">『 改 善 』 K A I Z E N — AÇÃO ENTRE MEMBROS</text>
${desenho}
<text x="330" y="560" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="27" font-weight="bold" fill="#f1f5f9">${esc(cortar(autor || '', 26))}</text>
<text x="670" y="560" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="27" font-weight="bold" fill="#f1f5f9">${esc(cortar(parceiro || 'o grupo', 26))}</text>
<text x="500" y="605" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="24" fill="#94a3b8">${esc(cortar(frase || '', 64))}</text>
</svg>`;
    return await sharp(Buffer.from(svg)).png().toBuffer();
  } catch { return null; }
}

/** TOP 5: cinco participantes reais, 1º→5º, com nome e percentual. */
async function top5({ titulo, itens, cor } = {}) {
  if (!sharp) return null;
  try {
    const W = 1000, H = 640, c = corValida(cor, '#f59e0b');
    const medalhas = ['1', '2', '3', '4', '5'];
    const rows = (itens || []).slice(0, 5).map((it, i) => {
      const y = 185 + i * 84;
      const pct = Math.max(0, Math.min(100, Number(it.percentual) || 0));
      return `<circle cx="95" cy="${y}" r="30" fill="${i === 0 ? c : '#1e293b'}"/>` +
        `<text x="95" y="${y + 9}" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="26" font-weight="bold" fill="#ffffff">${medalhas[i] || (i + 1) + 'º'}</text>` +
        `<text x="150" y="${y - 4}" font-family="DejaVu Sans, sans-serif" font-size="30" fill="#f1f5f9">${esc(cortar(it.rotulo || 'Participante', 30))}</text>` +
        `<text x="150" y="${y + 26}" font-family="DejaVu Sans, sans-serif" font-size="22" fill="#94a3b8">${pct}%</text>` +
        `<rect x="560" y="${y - 8}" width="330" height="18" rx="9" fill="#1e293b"/>` +
        `<rect x="560" y="${y - 8}" width="${Math.round(330 * pct / 100)}" height="18" rx="9" fill="${c}"/>`;
    }).join('');
    const svg =
`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
<rect width="${W}" height="${H}" rx="28" fill="#0f172a"/>
<rect width="${W}" height="10" fill="${c}"/>
<text x="60" y="85" font-family="DejaVu Sans, sans-serif" font-size="42" font-weight="bold" fill="#ffffff">${esc(cortar(titulo || 'TOP 5', 34))}</text>
<text x="60" y="128" font-family="DejaVu Sans, sans-serif" font-size="24" fill="#94a3b8">『 改 善 』 K A I Z E N — TOP 5 do grupo</text>
${rows}
<text x="60" y="610" font-family="DejaVu Sans, sans-serif" font-size="22" fill="#64748b">Sorteio entre participantes reais — brincadeira fictícia</text>
</svg>`;
    return await sharp(Buffer.from(svg)).png().toBuffer();
  } catch { return null; }
}

/** Tabuleiro do jogo da velha (9 casas; X/O/—). */
async function velha({ tabuleiro, titulo } = {}) {
  if (!sharp) return null;
  try {
    const W = 760, H = 880;
    const casas = (tabuleiro || []).slice(0, 9);
    let cel = '';
    for (let i = 0; i < 9; i++) {
      const x = 80 + (i % 3) * 205, y = 190 + Math.floor(i / 3) * 205;
      const v = casas[i] || '';
      const cor = v === 'X' ? '#38bdf8' : (v === 'O' ? '#fb7185' : '#334155');
      cel += `<rect x="${x}" y="${y}" width="185" height="185" rx="18" fill="#1e293b"/>` +
        `<text x="${x + 92}" y="${y + 128}" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="110" font-weight="bold" fill="${cor}">${esc(v || '·')}</text>`;
    }
    const svg =
`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
<rect width="${W}" height="${H}" rx="28" fill="#0f172a"/>
<rect width="${W}" height="10" fill="#38bdf8"/>
<text x="80" y="100" font-family="DejaVu Sans, sans-serif" font-size="42" font-weight="bold" fill="#ffffff">${esc(cortar(titulo || 'JOGO DA VELHA', 34))}</text>
<text x="80" y="142" font-family="DejaVu Sans, sans-serif" font-size="24" fill="#94a3b8">『 改 善 』 K A I Z E N</text>
${cel}
<text x="80" y="845" font-family="DejaVu Sans, sans-serif" font-size="22" fill="#64748b">Toque em uma casa para jogar</text>
</svg>`;
    return await sharp(Buffer.from(svg)).png().toBuffer();
  } catch { return null; }
}

module.exports = { cartaoBrincadeira, medidor, cena, top5, velha, esc, corValida, cortar };
