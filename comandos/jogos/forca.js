'use strict';
/**
 * FORCA por botões A–Z — motor em sistema/brincadeiras/minigames.js.
 * O uso antigo ".forca <letra>" continua funcionando (mesma sessão).
 */
const mini = require('../../sistema/brincadeiras/minigames');
module.exports = {
  name: 'forca', aliases: [], category: 'jogos',
  execute: async (ctx) => mini.iniciarForca(ctx)
};
