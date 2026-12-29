'use strict';
global.__kaizenStart = Date.now();
const fs = require('fs');
const path = require('path');

function banner() {
  console.log(`
『 改 善 』 K A I Z E N

𖦹 Creator   : Wender Dev
𖦹 System    : Kaizen Bot
𖦹 Version   : 1.0.0
𖦹 Condition : Starting
𖦹 Runtime   : 0s
𖦹 Command   : [ - ]

「 SYSTEM HAS BEEN INITIALIZED 」

     改善は無限。
`);
}
banner();

let registry;
try { registry = require('./import'); } catch (e) { console.error('Erro ao carregar registro:', e.message); process.exit(1); }
registry.carregarTudo();
global.__kaizenTotalCommands = registry.tamanho();
console.log(`[KAIZEN] ${registry.tamanho()} comandos registrados.`);

const logger = require('./sistema/logger');
const { conectar, encerrar } = require('./sistema/conexao');
const proc = require('./processador');
const agendador = require('./sistema/agendador');
const aluguel = require('./sistema/aluguel');
const { lerConfig } = require('./sistema/identidade-visual');

function checarFFmpeg() {
  try {
    const diag = require('./sistema/midia').ffmpegDiagnostico();
    if (diag.ok) {
      console.log(`[KAIZEN] FFmpeg OK (${diag.bin === diag.caminho ? 'ffmpeg-static' : 'sistema'}${diag.versao ? ': ' + diag.versao.split('\n')[0] : ''}).`);
      return true;
    }
    if (!diag.pacoteInstalado) console.log('\n[KAIZEN] AVISO: pacote ffmpeg-static ausente. Rode: npm install\n');
    else if (!diag.existe) console.log(`\n[KAIZEN] AVISO: binário do FFmpeg não encontrado em ${diag.caminho} (o download do ffmpeg-static falhou). Rode npm install de novo; no Termux: pkg install ffmpeg -y\n`);
    else if (!diag.executavel) console.log(`\n[KAIZEN] AVISO: ${diag.caminho} sem permissão de execução. Rode: chmod +x ${diag.caminho}\n`);
    else console.log(`\n[KAIZEN] AVISO: FFmpeg (${diag.bin}) não executa neste ambiente (arquitetura?). Rode npm install no servidor ou pkg install ffmpeg (Termux).\n`);
    return false;
  } catch (e) { console.log('\n[KAIZEN] AVISO: falha ao diagnosticar o FFmpeg: ' + e.message + '\n'); return false; }
}
checarFFmpeg();

(async () => {
  agendador.iniciar(30000);
  setInterval(() => { try { aluguel.limparExpirados(); } catch {} }, 60000);
  const sock = await conectar({
    onConnection: (s) => {
      agendador.vincularSock(s);
      console.log('\n『 改 善 』 K A I Z E N — Online. Envie "menu" no WhatsApp para testar.\n');
      logger.gravar('SUCCESS', 'SYSTEM ONLINE', [`Commands : ${registry.tamanho()}`, `User     : ${s.user?.name || '-'}`]);
    },
    onMessages: async (s, msg) => {
      // Cliques de botao (Baileys 7) sao tratados no processador via respostaBotao.
      // Mantem compatibilidade com o texto legado "join:..." digitado/clicado.
      const texto = require('./sistema/midia').textoDaMensagem(msg) || '';
      if (typeof texto === 'string' && texto.startsWith('join:')) {
        const identidade = require('./sistema/identidade').identificarRemetente(msg);
        const dono = require('./sistema/permissoes').ehDono(identidade);
        await proc.tratarCliqueJoin(s, msg, texto, identidade, dono);
        return;
      }
      await proc.processar(s, msg);
    },
    onGroupParticipants: (s, ev) => proc.onGroupParticipants(s, ev),
    onGroupJoinRequest: (s, ev) => proc.onGroupJoinRequest(s, ev),
    onMessageUpdate: (s, updates) => proc.onMessageUpdate(s, updates)
  });
  // Watchdog de sessão: evita múltiplas instâncias escrevendo na mesma sessão
  const lock = path.join(__dirname, 'session', '.kaizen.lock');
  try { fs.writeFileSync(lock, String(process.pid)); } catch {}

  const encerrarSeguro = async (sinal) => {
    console.log(`\n[KAIZEN] Encerrando (${sinal})...`);
    encerrar();
    agendador.parar();
    try { if (sock.ws) sock.ws.close(); } catch {}
    setTimeout(() => process.exit(0), 500);
  };
  process.on('SIGINT', () => encerrarSeguro('SIGINT'));
  process.on('SIGTERM', () => encerrarSeguro('SIGTERM'));
  process.on('uncaughtException', (e) => logger.gravar('ERROR', 'UNCAUGHT EXCEPTION', [e.message]));
  process.on('unhandledRejection', (e) => logger.gravar('ERROR', 'UNHANDLED REJECTION', [String(e?.message || e)]));
  process.on('exit', () => { try { encerrar(); } catch {} });
})();
