'use strict';
const m = require('./menu');
module.exports = { montar: (ctx) => m.montarMenuCategoria(ctx, 'dono'), enviar: (sock, ctx) => m.enviarMenuCategoria(sock, ctx, 'dono') };
