'use strict';
module.exports = { name: 'perfil', aliases: [], category: 'grupo', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('MEU PERFIL', ['𖦹 Nome: ' + (ctx.pushname||'-'), '𖦹 Número: ' + (ctx.identidade.numero || 'LID (número oculto)')])); } };
