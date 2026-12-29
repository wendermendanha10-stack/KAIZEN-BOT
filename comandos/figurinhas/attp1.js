'use strict';
module.exports = { name: 'attp1', aliases: [], category: 'figurinhas', execute: async (ctx) => {
  const { cartao } = require('../../sistema/identidade-visual');
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  const textoBruto = String(ctx.argsText || 'KAIZEN').trim().slice(0, 30);
  const fonte = textoBruto.length > 14 ? 40 : textoBruto.length > 8 ? 54 : 72;
  try { const sharp = require('sharp'); const fundo = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><rect width="512" height="512" fill="#7c3aed"/></svg>'); let img = sharp(fundo); if (textoBruto) { const svgTxt = '<svg width="512" height="512"><text x="50%" y="50%" font-family="Arial" font-size="' + fonte + '" font-weight="bold" fill="white" text-anchor="middle" dominant-baseline="middle">' + esc(textoBruto) + '</text></svg>'; img = img.composite([{ input: Buffer.from(svgTxt) }]); } const out = await img.resize(512, 512).webp({ quality: 80 }).toBuffer(); if (!out || out.length < 100 || out.slice(0, 4).toString() !== 'RIFF') throw new Error('WebP inválido gerado.'); await ctx.sock.sendMessage(ctx.chatJid, { sticker: out }, { quoted: ctx.msg }); } catch (e) { await ctx.reply(cartao('ERROR', ['Falha ao gerar a figurinha.', String(e.message || e).slice(0, 300)])); }
} };
