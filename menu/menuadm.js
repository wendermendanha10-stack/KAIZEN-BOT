'use strict';
const m = require('./menu');
module.exports = { montar: (ctx) => m.montarMenuCategoria(ctx, 'admin'), enviar: (sock, ctx) => m.enviarMenuCategoria(sock, ctx, 'admin') };
