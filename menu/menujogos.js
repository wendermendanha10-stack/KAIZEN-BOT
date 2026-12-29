'use strict';
const m = require('./menu');
module.exports = { montar: (ctx) => m.montarMenuCategoria(ctx, 'jogos'), enviar: (sock, ctx) => m.enviarMenuCategoria(sock, ctx, 'jogos') };
