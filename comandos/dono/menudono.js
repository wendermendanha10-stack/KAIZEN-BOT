'use strict';
const { montarMenuCategoria } = require('../../menu/menu');
module.exports = { name: 'menudono', aliases: ['menu2'], category: 'dono', ownerOnly: true, execute: async (ctx) => { await ctx.reply(montarMenuCategoria(ctx, 'dono')); } };
