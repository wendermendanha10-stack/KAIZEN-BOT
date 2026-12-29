'use strict';
module.exports = { name: 'tempopg', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => {
const { cartao } = require('../../sistema/identidade-visual');
  const P = require('../../sistema/permissoes');
  const I = require('../../sistema/identidade');
const AG = require('../../sistema/agendador'); const sub = (ctx.args[0]||'').toLowerCase(); if (sub==='off'){ AG.remover(ctx.chatJid); return ctx.reply(cartao('TEMPO PG OFF', ['Agendamento removido.'])); } if (sub==='status'){ const c = AG.get(ctx.chatJid); return ctx.reply(cartao('TEMPO PG STATUS', [c ? '𖦹 Abrir: ' + (c.abrir||'-') + ' Fechar: ' + (c.fechar||'-') : 'Sem agendamento.'])); } if (sub==='abrir' || sub==='fechar'){ const hora = ctx.args[1]; if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(hora||'')) return ctx.reply(cartao('TEMPO PG', ['Uso: ' + ctx.prefix + 'tempopg abrir HH:MM | fechar HH:MM'])); const cur = AG.get(ctx.chatJid) || {}; cur[sub] = hora; cur.tz = cur.tz || 'America/Sao_Paulo'; AG.definir(ctx.chatJid, cur); return ctx.reply(cartao('TEMPO PG SET', ['𖦹 ' + sub + ': ' + hora])); } await ctx.reply(cartao('TEMPO PG', ['Uso: ' + ctx.prefix + 'tempopg abrir/fechar HH:MM | status | off']));
} };
