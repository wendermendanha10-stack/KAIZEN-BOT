'use strict';
module.exports = { name: 'atualizar', aliases: [], category: 'dono', ownerOnly: true, execute: async (ctx) => {
  const { execSync } = require('child_process');
  try { const out = execSync('npm install --silent', { cwd: require('path').join(__dirname, '../..'), timeout: 180000 }).toString(); await ctx.reply('『 改 善 』 K A I Z E N\n\n𖦹 UPDATE\n\nDependências atualizadas. Reinicie o bot.\n\n改善は無限。'); }
  catch (e) { await ctx.reply('『 改 善 』 K A I Z E N\n\n𖦹 ERROR\n\n' + e.message.slice(0, 500)); }
} };
