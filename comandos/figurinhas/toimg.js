'use strict';
module.exports = { name: 'toimg', aliases: [], category: 'figurinhas', execute: async (ctx) => {
  const M = require('../../sistema/midia');
  const { cartao } = require('../../sistema/identidade-visual');
  const cfg = require('../../sistema/identidade-visual').lerConfig();
  const meta = { packname: '『 改 善 』 K A I Z E N', author: 'Wender Dev — ' + (ctx.pushname || 'Usuário') };
  const alvo = ctx.quotedMsg || ctx.msg; const buf = await M.baixarBuffer(ctx.sock, alvo).catch(() => null); if (!buf) return ctx.reply(cartao('TOIMG', ['Responda a uma figurinha.'])); try { const fs = require('fs'); const path = require('path'); const entrada = M.tmp('stk', '.webp'); fs.writeFileSync(entrada, buf); const saida = M.tmp('img', '.png'); await M.rodar(['-y','-i',entrada, saida]); const img = fs.readFileSync(saida); await ctx.sock.sendMessage(ctx.chatJid, { image: img }, { quoted: ctx.msg }); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }
} };
