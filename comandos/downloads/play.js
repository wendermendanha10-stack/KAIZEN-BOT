'use strict';
/**
 * PLAY — busca por nome (Deezer) + download do preview oficial de 30s.
 * O provedor anterior de terceiros foi TESTADO em 2026-12-28 e está
 * morto (DNS ENOTFOUND), por isso foi substituído pela API pública
 * da Deezer (api.deezer.com/search), que respondeu com preview MP3 real
 * (~480 KB) neste ambiente. Nenhum endpoint inventado: a URL do preview
 * vem da própria resposta da Deezer.
 * Cache em disco (cache/play/<id>.mp3 + meta json, TTL 7 dias) para não
 * baixar de novo a mesma música. Limites: áudio final <= 16 MB.
 * Links: aceita link da Deezer (deezer.com/track/<id>) e YouTube apenas
 * como texto de busca (sem baixar do YouTube — não há provedor válido).
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const LIMITE_BYTES = 16 * 1024 * 1024;
const CACHE_DIR = path.join(__dirname, '..', '..', 'cache', 'play');
const TTL_CACHE_MS = 7 * 24 * 60 * 60 * 1000;

function garantirCache() { fs.mkdirSync(CACHE_DIR, { recursive: true }); }
function chaveCache(texto) { return crypto.createHash('sha1').update(String(texto).toLowerCase().trim()).digest('hex').slice(0, 20); }
function lerCache(chave) {
  try {
    const metaP = path.join(CACHE_DIR, chave + '.json');
    const arqP = path.join(CACHE_DIR, chave + '.mp3');
    if (!fs.existsSync(metaP) || !fs.existsSync(arqP)) return null;
    const meta = JSON.parse(fs.readFileSync(metaP, 'utf8'));
    if (Date.now() - (meta.em || 0) > TTL_CACHE_MS) return null;
    const buf = fs.readFileSync(arqP);
    return buf.length ? { buf, meta } : null;
  } catch { return null; }
}
function gravarCache(chave, buf, meta) {
  try {
    garantirCache();
    fs.writeFileSync(path.join(CACHE_DIR, chave + '.mp3'), buf);
    fs.writeFileSync(path.join(CACHE_DIR, chave + '.json'), JSON.stringify({ ...meta, em: Date.now() }));
  } catch {}
}
function ehLinkDeezer(q) {
  const m = String(q).match(/deezer\.com\/(?:[a-z]{2}\/)?track\/(\d+)/i);
  return m ? m[1] : null;
}
function fmtDuracao(seg) {
  if (!seg || seg < 0) return '-';
  const m = Math.floor(seg / 60), s = seg % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

module.exports = {
  name: 'play',
  aliases: ['tocar', 'musica', 'música'],
  category: 'downloads',
  _chaveCache: chaveCache,
  _lerCache: lerCache,
  _ehLinkDeezer: ehLinkDeezer,
  execute: async (ctx) => {
    const { cartao } = require('../../sistema/identidade-visual');
    const q = String(ctx.argsText || '').trim();
    if (!q) return ctx.reply(cartao('PLAY', [`Uso: ${ctx.prefix}play <nome da música>`]));
    const ax = require('axios');
    const chave = chaveCache(q);
    const cache = lerCache(chave);
    if (cache) {
      await ctx.react('⏳').catch(() => {});
      await ctx.sock.sendMessage(ctx.chatJid, {
        audio: cache.buf, mimetype: 'audio/mpeg',
        fileName: `${cache.meta.titulo}.mp3`, ptt: false
      }, { quoted: ctx.msg });
      await ctx.react('🎵').catch(() => {});
      return;
    }
    let faixa = null;
    try {
      const idDeezer = ehLinkDeezer(q);
      if (idDeezer) {
        const r = await ax.get(`https://api.deezer.com/track/${idDeezer}`, { timeout: 20000 });
        faixa = r.data && r.data.id ? r.data : null;
      } else {
        const busca = q.replace(/^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/\S+\s*/i, '').trim() || q;
        const r = await ax.get('https://api.deezer.com/search', { params: { q: busca, limit: 5 }, timeout: 20000 });
        faixa = (r.data?.data || []).find(t => t.preview) || null;
      }
    } catch (e) {
      return ctx.reply(cartao('PLAY', ['Falha ao pesquisar a música no provedor (Deezer).', String(e.message || e).slice(0, 200)]));
    }
    if (!faixa?.preview) {
      return ctx.reply(cartao('PLAY', [`Não encontrei áudio para: ${q}`, 'Tente outro nome (artista + música).']));
    }
    const titulo = String(faixa.title || q).replace(/[\\/:*?"<>|]/g, '').trim().slice(0, 80) || 'musica';
    const artista = faixa.artist?.name || 'Desconhecido';
    try {
      await ctx.react('⏳').catch(() => {});
      const aud = await ax.get(faixa.preview, {
        responseType: 'arraybuffer', timeout: 60000,
        maxContentLength: LIMITE_BYTES + 1, maxBodyLength: LIMITE_BYTES + 1
      });
      const buf = Buffer.from(aud.data);
      if (!buf.length) return ctx.reply(cartao('PLAY', ['O áudio retornou vazio. Tente outra música.']));
      if (buf.length > LIMITE_BYTES) return ctx.reply(cartao('PLAY', ['O áudio excede o limite de 16 MB do WhatsApp.']));
      gravarCache(chave, buf, { titulo, artista, duracao: faixa.duration || 0, preview: faixa.preview });
      await ctx.sock.sendMessage(ctx.chatJid, {
        audio: buf, mimetype: 'audio/mpeg', fileName: `${titulo}.mp3`, ptt: false
      }, { quoted: ctx.msg });
      await ctx.reply(cartao('PLAY', [
        `𖦹 Música   : ${titulo}`,
        `𖦹 Artista  : ${artista}`,
        `𖦹 Duração  : ${fmtDuracao(faixa.duration)} (preview de 30s enviado)`,
        `𖦹 Tamanho  : ${(buf.length / 1024).toFixed(0)} KB`
      ]));
      await ctx.react('🎵').catch(() => {});
    } catch (e) {
      await ctx.react('❌').catch(() => {});
      return ctx.reply(cartao('ERROR', ['Falha no download do áudio.', String(e.message || e).slice(0, 250)]));
    }
  }
};
