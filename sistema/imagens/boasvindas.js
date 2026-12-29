'use strict';
/**
 * BOAS-VINDAS COM IMAGEM (mesmo gerador visual do projeto, via sharp).
 * Foto de perfil circular quando disponível; nome, grupo, nº de membros
 * e legenda personalizada com #user / #group / #membro (e @user legado).
 * Qualquer falha (sem foto, sem sharp, timeout) retorna null e o
 * processador cai para o texto de boas-vindas que já existia.
 */
let sharp = null;
try { sharp = require('sharp'); } catch { sharp = null; }
const { esc, cortar } = require('./gerador');

function aplicarVariaveis(legenda, vars = {}) {
  let txt = String(legenda || '');
  const user = vars.user != null ? String(vars.user) : '';
  const group = vars.group != null ? String(vars.group) : '';
  const membro = vars.membro != null ? String(vars.membro) : '';
  txt = txt.split('#user').join(user).split('@user').join(user).split('{pushname}').join(user);
  txt = txt.split('#group').join(group);
  txt = txt.split('#membro').join(membro);
  return txt;
}

async function baixarFoto(sock, jid) {
  try {
    if (!sock || typeof sock.profilePictureUrl !== 'function' || !jid) return null;
    const url = await sock.profilePictureUrl(jid, 'image').catch(() => null);
    if (!url) return null;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 5000);
    const resp = await fetch(url, { signal: ctrl.signal }).catch(() => null);
    clearTimeout(timer);
    if (!resp || !resp.ok) return null;
    const buf = Buffer.from(await resp.arrayBuffer());
    return buf && buf.length > 100 ? buf : null;
  } catch { return null; }
}

async function gerarBoasVindas({ sock, jid, participante, grupoNome, membros, legenda } = {}) {
  if (!sharp) return null;
  try {
    const W = 1100, H = 560;
    const nome = cortar(participante && (participante.name || participante.notify || participante.username) || '', 34)
      || (jid && !String(jid).endsWith('@lid') ? '@' + String(jid).split('@')[0] : 'Participante');
    const grupo = cortar(grupoNome || 'Grupo', 40);
    const n = membros == null ? '—' : String(membros);
    const linhasLegenda = String(legenda || '').split('\n').slice(0, 4).map(l => cortar(l, 46));
    const linhasSvg = linhasLegenda.map((l, i) =>
      `<text x="430" y="${300 + i * 40}" font-family="DejaVu Sans, sans-serif" font-size="27" fill="#cbd5e1">${esc(l)}</text>`).join('');
    const svg =
`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
<rect width="${W}" height="${H}" rx="28" fill="#0f172a"/>
<rect width="${W}" height="10" fill="#38bdf8"/>
<circle cx="215" cy="270" r="140" fill="#1e293b"/>
<text x="215" y="292" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="54" font-weight="bold" fill="#38bdf8">${esc(nome.slice(0, 1).toUpperCase() || '?')}</text>
<text x="430" y="150" font-family="DejaVu Sans, sans-serif" font-size="52" font-weight="bold" fill="#ffffff">SEJA BEM-VINDO!</text>
<text x="430" y="205" font-family="DejaVu Sans, sans-serif" font-size="32" fill="#f1f5f9">${esc('@' + nome.replace(/^@/, ''))}</text>
<text x="430" y="250" font-family="DejaVu Sans, sans-serif" font-size="25" fill="#94a3b8">${esc(grupo)} — ${esc(n)} membros</text>
${linhasSvg}
<text x="430" y="520" font-family="DejaVu Sans, sans-serif" font-size="24" fill="#64748b">『 改 善 』 K A I Z E N BOT</text>
</svg>`;
    let base = await sharp(Buffer.from(svg)).png().toBuffer();
    const foto = await baixarFoto(sock, jid).catch(() => null);
    if (foto) {
      try {
        const redonda = await sharp(foto).resize(280, 280, { fit: 'cover' })
          .composite([{
            input: Buffer.from(`<svg width="280" height="280" xmlns="http://www.w3.org/2000/svg"><circle cx="140" cy="140" r="140" fill="#ffffff"/></svg>`),
            blend: 'dest-in'
          }]).png().toBuffer();
        base = await sharp(base).composite([{ input: redonda, left: 75, top: 130 }]).png().toBuffer();
      } catch {}
    }
    return base;
  } catch { return null; }
}

module.exports = { gerarBoasVindas, aplicarVariaveis, baixarFoto };
