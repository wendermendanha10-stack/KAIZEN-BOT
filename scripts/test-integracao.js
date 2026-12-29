'use strict';
global.__kaizenStart = Date.now();
const registry = require('../import');
registry.carregarTudo();
const proc = require('../processador');
const A = require('../sistema/aluguel');
const PERM = require('../sistema/permissoes');
const cfg = require('../sistema/identidade-visual').lerConfig();
const DONO_NUM = cfg.ownerNumber;
const GRUPO = '120207000000000000@g.us';
A.adicionarTempo(GRUPO, 7 * 86400000);

const enviadas = [];
const sockFalso = {
  user: { id: DONO_NUM + '@s.whatsapp.net', name: 'Kaizen Bot' },
  sendMessage: async (jid, content) => { enviadas.push({ jid, content }); return {}; },
  groupMetadata: async () => ({
    subject: 'Grupo Teste', creation: 1700000000, owner: DONO_NUM + '@s.whatsapp.net',
    participants: [
      { id: DONO_NUM + '@s.whatsapp.net', admin: 'superadmin' },
      { id: '5511999999999@s.whatsapp.net', admin: 'admin' },
      { id: '5511888888888@s.whatsapp.net', admin: null }
    ]
  }),
  groupParticipantsUpdate: async () => {},
  groupSettingUpdate: async () => {},
  groupUpdate: async () => {},
  groupInviteCode: async () => 'TESTCODE',
  groupRevokeInvite: async () => {},
  updateProfilePicture: async () => {}
};
function msg(texto, opts = {}) {
  const de = opts.de || DONO_NUM + '@s.whatsapp.net';
  return {
    key: { remoteJid: opts.grupo ? GRUPO : de, participant: opts.grupo ? de : undefined, fromMe: false, id: 'TEST' + Math.random() },
    pushName: opts.nome || 'Wender',
    message: opts.citada ? {
      extendedTextMessage: {
        text: texto,
        contextInfo: { stanzaId: 'CITADA123', participant: '5511888888888@s.whatsapp.net', quotedMessage: { conversation: 'mensagem original' } }
      }
    } : { conversation: texto }
  };
}
let falhas = 0;
function checar(nome, cond, extra) { console.log(`  [${cond ? 'OK' : 'FALHA'}] ${nome}${extra ? ' — ' + extra : ''}`); if (!cond) falhas++; }

(async () => {
  console.log('\n『 改 善 』 K A I Z E N — INTEGRAÇÃO SIMULADA\n');
  // menu dono
  enviadas.length = 0;
  await proc.processar(sockFalso, msg('.menu', { grupo: true }));
  const t1 = enviadas.map(e => e.content.text || e.content.caption || (e.content.interactive ? e.content.interactive.body : '')).join('\n');
  const temImagem = enviadas.some(e => (e.content.image && e.content.image.length > 1000) || (e.content.interactive && e.content.interactive.header && e.content.interactive.header.image));
  const temBotoesV7 = enviadas.some(e => e.content.interactive && e.content.interactive.nativeFlow && e.content.interactive.nativeFlow.buttons.length >= 4);
  checar('.menu responde com cabecalho + imagem + botoes', t1.includes('selecione uma opção') && t1.includes('『 改 善 』 K A I Z E N') && temImagem && temBotoesV7);
  // ping não-dono com aluguel ativo
  enviadas.length = 0;
  await proc.processar(sockFalso, msg('.ping', { grupo: true, de: '5511888888888@s.whatsapp.net', nome: 'Membro' }));
  const t2 = enviadas.map(e => e.content.text || '').join('\n');
  checar('.ping membro (aluguel ativo)', t2.includes('PONG'));
  // /d como admin respondendo mensagem citada
  enviadas.length = 0;
  await proc.processar(sockFalso, msg('/d', { grupo: true, de: '5511999999999@s.whatsapp.net', nome: 'Admin', citada: true }));
  const deletou = enviadas.some(e => e.content.delete && e.content.delete.id === 'CITADA123');
  checar('/d apaga mensagem citada', deletou, JSON.stringify(enviadas.map(e => Object.keys(e.content))));
  // comando de dono negado p/ não-dono
  enviadas.length = 0;
  await proc.processar(sockFalso, msg('.reiniciar', { grupo: true, de: '5511888888888@s.whatsapp.net', nome: 'Membro' }));
  const t4 = enviadas.map(e => e.content.text || '').join('\n');
  checar('dono-only negado p/ membro', t4.includes('ACCESS DENIED'));
  // quiz inicia
  enviadas.length = 0;
  await proc.processar(sockFalso, msg('.quiz', { grupo: true }));
  // Quiz agora sai como interactive (body + botoes mini:quiz) — le o body real.
  const t5 = enviadas.map(e => e.content.text || (e.content.interactive && e.content.interactive.body) || '').join('\n');
  const botoesQuiz = enviadas.some(e => e.content.interactive && (e.content.interactive.nativeFlow.buttons || []).some(b => String(b.id || '').startsWith('mini:quiz:')));
  checar('.quiz inicia pergunta (botoes)', t5.includes('QUIZ') && botoesQuiz, 'botoes=' + botoesQuiz + ' texto=' + t5.slice(0, 120));
  // aluguel expirado bloqueia membro comum
  A.remover(GRUPO);
  enviadas.length = 0;
  await proc.processar(sockFalso, msg('.ping', { grupo: true, de: '5511888888888@s.whatsapp.net', nome: 'Membro' }));
  const t6 = enviadas.map(e => e.content.text || '').join('\n');
  checar('sem aluguel bloqueia comando comum', t6.includes('ALUGUEL NECESSÁRIO'));
  A.adicionarTempo(GRUPO, 7 * 86400000);
  console.log(falhas ? `\n[KAIZEN] INTEGRAÇÃO FALHOU (${falhas})\n` : '\n[KAIZEN] INTEGRAÇÃO PASSOU ✓\n');
  process.exit(falhas ? 1 : 0);
})();
