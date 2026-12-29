'use strict';
/**
 * PEDRA, PAPEL E TESOURA por botões — motor em sistema/brincadeiras/minigames.js.
 * Contra o bot: botões (ou ".ppt pedra|papel|tesoura" legado).
 * Contra @pessoa: escolha secreta dos dois lados pelos botões.
 */
const mini = require('../../sistema/brincadeiras/minigames');
module.exports = {
  name: 'ppt', aliases: ['pedrapapeltesoura'], category: 'jogos',
  execute: async (ctx) => mini.iniciarPpt(ctx)
};
