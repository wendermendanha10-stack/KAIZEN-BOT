'use strict';
module.exports = { name: 'menudownloads', aliases: [], category: 'outros', execute: async (ctx) => { const { enviarMenuCategoria } = require('../../menu/menu'); await enviarMenuCategoria(ctx.sock, ctx, 'downloads'); } };
