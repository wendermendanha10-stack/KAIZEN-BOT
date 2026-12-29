'use strict';
module.exports = { name: 'menufigurinhas', aliases: [], category: 'outros', execute: async (ctx) => { const { enviarMenuCategoria } = require('../../menu/menu'); await enviarMenuCategoria(ctx.sock, ctx, 'figurinhas'); } };
