'use strict';
module.exports = { name: 'menuferramentas', aliases: [], category: 'outros', execute: async (ctx) => { const { enviarMenuCategoria } = require('../../menu/menu'); await enviarMenuCategoria(ctx.sock, ctx, 'ferramentas'); } };
