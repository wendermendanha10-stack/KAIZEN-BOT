'use strict';
module.exports = { name: 'menuutils', aliases: [], category: 'outros', execute: async (ctx) => { const { enviarMenuCategoria } = require('../../menu/menu'); await enviarMenuCategoria(ctx.sock, ctx, 'utils'); } };
