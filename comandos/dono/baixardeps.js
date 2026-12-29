'use strict';
module.exports = {
  name: 'baixardeps',
  aliases: ['instalardeps'],
  category: 'dono',
  ownerOnly: true,
  execute: async (ctx) => {
    const depCmd = ctx.registry.buscar('dependencias');
    if (!depCmd || typeof depCmd._instalarFaltando !== 'function') {
      return ctx.reply('Comando dependencias não carregado.');
    }
    return depCmd._instalarFaltando(ctx);
  }
};
