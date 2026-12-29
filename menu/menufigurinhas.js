'use strict';
const m = require('./menu');
module.exports = { montar: (ctx) => m.montarMenuCategoria(ctx, 'figurinhas'), enviar: (sock, ctx) => m.enviarMenuCategoria(sock, ctx, 'figurinhas') };
