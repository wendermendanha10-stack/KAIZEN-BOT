'use strict';
const m = require('./menu');
module.exports = { montar: (ctx) => m.montarMenuCategoria(ctx, 'brincadeiras'), enviar: (sock, ctx) => m.enviarMenuCategoria(sock, ctx, 'brincadeiras') };
