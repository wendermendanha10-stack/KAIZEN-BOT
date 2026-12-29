'use strict';
module.exports = { name: 'logs', aliases: [], category: 'dono', ownerOnly: true, execute: async (ctx) => {
  const fs = require('fs'); const path = require('path');
  const f = path.join(__dirname, '../../logs/kaizen.log');
  const txt = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').slice(-30).join('\n') : 'Sem logs.';
  await ctx.reply('『 改 善 』 K A I Z E N\n\n𖦹 SYSTEM LOGS\n\n' + txt.slice(-1800) + '\n\n改善は無限。');
} };
