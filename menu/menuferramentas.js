'use strict';
const m = require('./menu');
module.exports = { montar: (ctx) => m.montarMenuCategoria(ctx, 'ferramentas'), enviar: (sock, ctx) => m.enviarMenuCategoria(sock, ctx, 'ferramentas') };
