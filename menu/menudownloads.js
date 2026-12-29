'use strict';
const m = require('./menu');
module.exports = { montar: (ctx) => m.montarMenuCategoria(ctx, 'downloads'), enviar: (sock, ctx) => m.enviarMenuCategoria(sock, ctx, 'downloads') };
