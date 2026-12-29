'use strict';
module.exports = { name: 'adivinha', aliases: [], category: 'jogos', execute: async (ctx) => {
  const { cartao } = require('../../sistema/identidade-visual');
  const { LojaJson } = require('../../sistema/database');
  const E = new LojaJson('config/jogos-estado.json', {});
  const R = new LojaJson('config/ranking.json', {});
  const pontuar = (jid, pts) => { R.dados[jid] = (R.dados[jid]||0)+pts; R.salvar(); };
  
  const L = [{"q":"O que é, o que é? Tem dentes mas não morde.","a":"pente"},{"q":"O que é, o que é? Quanto mais você tira, maior fica.","a":"buraco"},{"q":"O que é, o que é? Tem cabeça, tem dente, tem barba, não é homem nem mulher.","a":"alho"},{"q":"O que é, o que é? Anda com os pés na cabeça.","a":"piolho"}];
  const atual = E.dados[ctx.chatJid];
  if (atual && atual.tipo === 'adivinha') {
    if (ctx.argsText.trim().toLowerCase() === atual.resposta) { pontuar(ctx.userJid, 10); delete E.dados[ctx.chatJid]; E.salvar(); return ctx.reply(cartao('ADIVINHA', ['Correto! +10 pts', '𖦹 Resposta: ' + atual.resposta])); }
    return ctx.reply(cartao('ADIVINHA', ['Errado! Tente de novo.']));
  }
  const q = L[Math.floor(Math.random()*L.length)];
  E.dados[ctx.chatJid] = { tipo: 'adivinha', resposta: q.a }; E.salvar();
  await ctx.reply(cartao('ADIVINHA', ['𖦹 ' + q.q, '', 'Responda com ' + ctx.prefix + 'adivinha <resposta>']));

} };
