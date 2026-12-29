'use strict';
module.exports = { name: 'menu', aliases: [], category: 'outros', execute: async (ctx) => { const { enviarMenuPrincipal } = require('../../menu/menu'); await enviarMenuPrincipal(ctx.sock, ctx); } };
