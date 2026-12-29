'use strict';
module.exports = { name: 'togif', aliases: [], category: 'figurinhas', execute: async (ctx) => {
  const M = require('../../sistema/midia');
  const { cartao } = require('../../sistema/identidade-visual');
  const cfg = require('../../sistema/identidade-visual').lerConfig();
  const meta = { packname: '『 改 善 』 K A I Z E N', author: 'Wender Dev — ' + (ctx.pushname || 'Usuário') };
  const alvo = ctx.quotedMsg || ctx.msg; const buf = await M.baixarBuffer(ctx.sock, alvo).catch(() => null); if (!buf) return ctx.reply(cartao('TOGIF', ['Responda a um vídeo.'])); try { const fs = require('fs'); const entrada = M.tmp('vid', '.mp4'); fs.writeFileSync(entrada, buf); const saida = M.tmp('gif', '.gif'); await M.rodar(['-y','-i',entrada,'-vf','fps=12,scale=320:-1','-t','6',saida]); const gif = fs.readFileSync(saida); await ctx.sock.sendMessage(ctx.chatJid, { video: gif, gifPlayback: true }, { quoted: ctx.msg }); } catch(e){ await ctx.reply(cartao('ERROR', [e.message.slice(0,300)])); }
} };
