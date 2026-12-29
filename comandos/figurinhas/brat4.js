'use strict';
module.exports = { name: 'brat4', aliases: [], category: 'figurinhas', execute: async (ctx) => {
  const { cartao } = require('../../sistema/identidade-visual');
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  const textoBruto = String(ctx.argsText || 'BRAT').trim().slice(0, 30);
  const fonte = textoBruto.length > 14 ? 44 : textoBruto.length > 8 ? 60 : 84;
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><rect width="512" height="512" rx="40" fill="#7c3aed"/><text x="50%" y="52%" font-family="Arial Black, Arial" font-size="' + fonte + '" font-weight="900" fill="white" text-anchor="middle">' + esc(textoBruto) + '</text></svg>';
  try { const sharp = require('sharp'); const out = await sharp(Buffer.from(svg)).resize(512, 512).webp({ quality: 80 }).toBuffer(); if (!out || out.length < 100 || out.slice(0, 4).toString() !== 'RIFF') throw new Error('WebP inválido gerado.'); await ctx.sock.sendMessage(ctx.chatJid, { sticker: out }, { quoted: ctx.msg }); } catch (e) { await ctx.reply(cartao('ERROR', ['Falha ao gerar a figurinha.', String(e.message || e).slice(0, 300)])); }
} };
