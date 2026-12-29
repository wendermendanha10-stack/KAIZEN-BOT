'use strict';
/**
 * JOGO DA VELHA — desafio @pessoa com Aceitar/Recusar e tabuleiro por botões.
 * Motor em sistema/brincadeiras/minigames.js (sessões com TTL de 5 min).
 */
const mini = require('../../sistema/brincadeiras/minigames');
module.exports = {
  name: 'velha', aliases: ['jogodavelha'], category: 'jogos',
  execute: async (ctx) => mini.iniciarVelha(ctx)
};
