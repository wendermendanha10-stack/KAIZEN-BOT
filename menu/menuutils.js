'use strict';
const m = require('./menu');
module.exports = { montar: (ctx) => m.montarMenuCategoria(ctx, 'utils'), enviar: (sock, ctx) => m.enviarMenuCategoria(sock, ctx, 'utils') };
