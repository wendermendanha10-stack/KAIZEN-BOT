'use strict';
module.exports = { name: 'menuprincipal', aliases: [], category: 'outros', execute: async (ctx) => { const { enviarMenuCompleto } = require('../../menu/menu'); await enviarMenuCompleto(ctx.sock, ctx); } };
