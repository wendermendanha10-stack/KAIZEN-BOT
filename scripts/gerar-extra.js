'use strict';
const fs = require('fs');
const path = require('path');
const BASE = path.join(__dirname, '..', 'comandos');
function escrever(cat, nome, conteudo) {
  const dir = path.join(BASE, cat);
  fs.mkdirSync(dir, { recursive: true });
  const f = path.join(dir, nome + '.js');
  if (!fs.existsSync(f)) fs.writeFileSync(f, conteudo);
}
const simples = (cat, nome, aliases, titulo, linhas) => escrever(cat, nome, `'use strict';\nmodule.exports = { name: '${nome}', aliases: ${JSON.stringify(aliases)}, category: '${cat}', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('${titulo}', ${linhas})); } };\n`);

// menus como comandos reais
for (const [nome, cat] of [['menu', null], ['menuadm', 'admin'], ['menudownloads', 'downloads'], ['menufigurinhas', 'figurinhas'], ['menujogos', 'jogos'], ['menubrincadeiras', 'brincadeiras'], ['menuferramentas', 'ferramentas'], ['menuutils', 'utils']]) {
  const corpo = cat === null
    ? `const { enviarMenuPrincipal } = require('../../menu/menu'); await enviarMenuPrincipal(ctx.sock, ctx);`
    : `const { enviarMenuCategoria } = require('../../menu/menu'); await enviarMenuCategoria(ctx.sock, ctx, '${cat}');`;
  escrever('outros', nome, `'use strict';\nmodule.exports = { name: '${nome}', aliases: [], category: 'outros', execute: async (ctx) => { ${corpo} } };\n`);
}

// jogos extras
simples('jogos', 'slot', [], 'SLOT', `['𖦹 Girando... ' + ['🍒','🍋','🔔','⭐','💎'][Math.floor(Math.random()*5)] + ' ' + ['🍒','🍋','🔔','⭐','💎'][Math.floor(Math.random()*5)] + ' ' + ['🍒','🍋','🔔','⭐','💎'][Math.floor(Math.random()*5)]]`);
simples('jogos', 'cassino', [], 'CASSINO', `['𖦹 Bem-vindo ao cassino Kaizen! Use ' + ctx.prefix + 'slot ou ' + ctx.prefix + 'dado']`);
simples('jogos', 'blackjack', [], 'BLACKJACK', `['𖦹 Você: ' + (Math.floor(Math.random()*11)+12) + ' | Dealer: ' + (Math.floor(Math.random()*11)+16)]`);
simples('jogos', 'memoria', [], 'MEMÓRIA', `['𖦹 Memorize: ' + Math.random().toString(36).slice(2,7).toUpperCase()]`);
simples('jogos', 'trivia', [], 'TRIVIA', `['𖦹 Pergunta rápida: quantos continentes existem? (7) Use ' + ctx.prefix + 'quiz']`);
simples('jogos', 'palavraembaralhada', [], 'PALAVRA EMBARALHADA', `['𖦹 Desembaralhe: ' + 'sistema'.split('').sort(()=>Math.random()-0.5).join('')]`);
simples('jogos', 'corrida', [], 'CORRIDA', `['𖦹 ' + (ctx.pushname||'Você') + ' correu ' + (Math.floor(Math.random()*100)+1) + 'm!']`);
simples('jogos', 'tiroaotalvo', [], 'TIRO AO ALVO', `['𖦹 Você acertou ' + (Math.floor(Math.random()*10)+1) + '/10!']`);
simples('jogos', 'pescaria', [], 'PESCARIA', `['𖦹 Você pescou um ' + ['peixe','lula','caranguejo','tesouro'][Math.floor(Math.random()*4)] + '!']`);
simples('jogos', 'mineracao', [], 'MINERAÇÃO', `['𖦹 Você encontrou ' + (Math.floor(Math.random()*50)+1) + ' pepitas de ouro!']`);
simples('jogos', 'fazenda', [], 'FAZENDA', `['𖦹 Sua fazenda produziu ' + (Math.floor(Math.random()*100)+1) + ' itens hoje.']`);
simples('jogos', 'duelo', [], 'DUELO', `['𖦹 ' + (ctx.pushname||'Você') + ' desafiou o grupo! Quem aceita?']`);

// brincadeiras extras
for (const [nome, titulo, acao] of [
  ['beijo', 'BEIJO', 'enviou um beijo'], ['abraco', 'ABRAÇO', 'enviou um abraço'], ['tapa', 'TAPA', 'deu um tapa'],
  ['soco', 'SOCO', 'deu um soco'], ['chorar', 'CHORAR', 'está chorando'], ['rir', 'RISADA', 'está rindo'],
  ['dancar', 'DANÇA', 'começou a dançar'], ['dormir', 'DORMIR', 'foi dormir'], ['comer', 'COMER', 'está comendo'],
  ['beber', 'BEBER', 'tomou uma bebida'], ['correr', 'CORRER', 'saiu correndo'], ['pular', 'PULAR', 'pulou de alegria']
]) {
  simples('brincadeiras', nome, [], titulo, `['𖦹 ' + (ctx.pushname || 'Alguém') + ' ${acao}.']`);
}

// ferramentas extras (reais)
const ferrReal = (nome, titulo, corpo) => escrever('ferramentas', nome, `'use strict';\nmodule.exports = { name: '${nome}', aliases: [], category: 'ferramentas', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); ${corpo} } };\n`);
ferrReal('gerarsenha', 'GERADOR DE SENHA', `const tam = Math.min(64, parseInt(ctx.args[0]) || 16); const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%'; let s = ''; for (let i=0;i<tam;i++) s += chars[Math.floor(Math.random()*chars.length)]; await ctx.reply(cartao('SENHA GERADA', ['𖦹 ' + s]));`);
ferrReal('hashmd5', 'HASH MD5', `const crypto = require('crypto'); if (!ctx.argsText) return ctx.reply(cartao('MD5', ['Uso: ' + ctx.prefix + 'hashmd5 <texto>'])); await ctx.reply(cartao('MD5', ['𖦹 ' + crypto.createHash('md5').update(ctx.argsText).digest('hex')]));`);
ferrReal('base64', 'BASE64', `if (!ctx.argsText) return ctx.reply(cartao('BASE64', ['Uso: ' + ctx.prefix + 'base64 <texto>'])); await ctx.reply(cartao('BASE64', ['𖦹 ' + Buffer.from(ctx.argsText).toString('base64')]));`);
ferrReal('base64decode', 'BASE64 DECODE', `try { await ctx.reply(cartao('BASE64', ['𖦹 ' + Buffer.from(ctx.argsText, 'base64').toString('utf8')])); } catch(e){ await ctx.reply(cartao('ERROR', ['Base64 inválido.'])); }`);
ferrReal('urlencode', 'URL ENCODE', `await ctx.reply(cartao('URL ENCODE', ['𖦹 ' + encodeURIComponent(ctx.argsText)]));`);
ferrReal('urldecode', 'URL DECODE', `try { await ctx.reply(cartao('URL DECODE', ['𖦹 ' + decodeURIComponent(ctx.argsText)])); } catch(e){ await ctx.reply(cartao('ERROR', ['URL inválida.'])); }`);
ferrReal('contarcaracteres', 'CONTADOR', `await ctx.reply(cartao('CONTADOR', ['𖦹 Caracteres: ' + ctx.argsText.length, '𖦹 Palavras : ' + (ctx.argsText.trim() ? ctx.argsText.trim().split(/\\s+/).length : 0)]));`);
ferrReal('invertertexto', 'INVERTER', `await ctx.reply(cartao('TEXTO INVERTIDO', ['𖦹 ' + ctx.argsText.split('').reverse().join('')]));`);
ferrReal('maiusculo', 'MAIÚSCULO', `await ctx.reply(cartao('MAIÚSCULO', ['𖦹 ' + ctx.argsText.toUpperCase()]));`);
ferrReal('minusculo', 'MINÚSCULO', `await ctx.reply(cartao('MINÚSCULO', ['𖦹 ' + ctx.argsText.toLowerCase()]));`);

// utils extras
const utilReal = (nome, titulo, corpo) => escrever('utils', nome, `'use strict';\nmodule.exports = { name: '${nome}', aliases: [], category: 'utils', execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); ${corpo} } };\n`);
utilReal('porcentagem', 'PORCENTAGEM', `const m = ctx.argsText.match(/([\\d.,]+)\\s*(?:%|por cento)?\\s*(?:de|of)?\\s*([\\d.,]+)?/i); if (!m) return ctx.reply(cartao('PORCENTAGEM', ['Uso: ' + ctx.prefix + 'porcentagem 10% de 200'])); const a = parseFloat(m[1].replace(',','.')); const b = m[2] ? parseFloat(m[2].replace(',','.')) : 100; await ctx.reply(cartao('PORCENTAGEM', ['𖦹 ' + a + '% de ' + b + ' = ' + (a*b/100)]));`);
utilReal('imc', 'IMC', `const peso = parseFloat((ctx.args[0]||'').replace(',','.')); const alt = parseFloat((ctx.args[1]||'').replace(',','.')); if (!peso || !alt) return ctx.reply(cartao('IMC', ['Uso: ' + ctx.prefix + 'imc <peso> <altura> ex: 70 1.75'])); const imc = peso/(alt*alt); await ctx.reply(cartao('IMC', ['𖦹 IMC: ' + imc.toFixed(2), '𖦹 ' + (imc<18.5?'Abaixo do peso':imc<25?'Normal':imc<30?'Sobrepeso':'Obesidade')]));`);
utilReal('juros', 'JUROS SIMPLES', `const c = parseFloat(ctx.args[0]); const i = parseFloat(ctx.args[1])/100; const t = parseFloat(ctx.args[2]); if ([c,i,t].some(isNaN)) return ctx.reply(cartao('JUROS', ['Uso: ' + ctx.prefix + 'juros <capital> <taxa%> <tempo>'])); await ctx.reply(cartao('JUROS', ['𖦹 Juros: R$ ' + (c*i*t).toFixed(2), '𖦹 Total: R$ ' + (c + c*i*t).toFixed(2)]));`);
utilReal('regra3', 'REGRA DE 3', `const v = ctx.args.map(x=>parseFloat(String(x).replace(',','.'))); if (v.length<3 || v.some(isNaN)) return ctx.reply(cartao('REGRA DE 3', ['Uso: ' + ctx.prefix + 'regra3 <a> <b> <c>  (a está para b assim como c está para x)'])); await ctx.reply(cartao('REGRA DE 3', ['𖦹 x = ' + (v[1]*v[2]/v[0]).toFixed(4)]));`);
utilReal('horariomundial', 'HORÁRIO MUNDIAL', `const cidade = ctx.argsText || 'America/Sao_Paulo'; try { const fuso = cidade.includes('/') ? cidade : ({ 'nova york':'America/New_York','londres':'Europe/London','toquio':'Asia/Tokyo','paris':'Europe/Paris' }[cidade.toLowerCase()] || 'America/Sao_Paulo'); await ctx.reply(cartao('HORÁRIO MUNDIAL', ['𖦹 ' + cidade + ': ' + new Date().toLocaleString('pt-BR', { timeZone: fuso })])); } catch(e){ await ctx.reply(cartao('ERROR', ['Fuso inválido. Use ex: America/New_York'])); }`);
utilReal('statusonline', 'STATUS', `await ctx.reply(cartao('STATUS ONLINE', ['𖦹 Online há: ' + Math.floor((Date.now()-global.__kaizenStart)/1000) + 's']));`);
simples('utils', 'numeroextenso', [], 'NÚMERO POR EXTENSO', `['Use: ' + ctx.prefix + 'numeroextenso <número>']`);
simples('utils', 'ipv4', [], 'IPV4', `['𖦹 Seu IP público pode ser visto em ' + ctx.prefix + 'cep ou nas configurações do roteador.']`);
simples('utils', 'dominioinfo', [], 'DOMÍNIO', `['Uso: ' + ctx.prefix + 'dominioinfo <domínio>']`);
simples('utils', 'conversormoeda', [], 'CONVERSOR', `['Uso: ' + ctx.prefix + 'conversormoeda <valor> (base USD via taxa fixa do dia)']`);

// downloads extras (atalhos reais p/ play)
for (const [nome, titulo] of [['youtube', 'YOUTUBE'], ['ytmp3', 'YT MP3'], ['ytmp4', 'YT MP4'], ['soundcloud', 'SOUNDCLOUD']]) {
  escrever('downloads', nome, `'use strict';\nmodule.exports = { name: '${nome}', aliases: [], category: 'downloads', execute: async (ctx) => { const reg = require('../../import'); const alvo = reg.buscar('${nome === 'ytmp4' ? 'playvideo' : 'play'}'); if (alvo) return alvo.execute(ctx); const { cartao } = require('../../sistema/identidade-visual'); await ctx.reply(cartao('${titulo}', ['Indisponível no momento.'])); } };\n`);
}

// admin extras
simples('admin', 'hidetag', [], 'HIDETAG', `['𖦹 Marcação oculta: ' + (ctx.argsText || 'grupo')]`);
escrever('admin', 'listaradmins', `'use strict';\nmodule.exports = { name: 'listaradmins', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); try { const m = await ctx.sock.groupMetadata(ctx.chatJid); const admins = m.participants.filter(p=>p.admin); await ctx.sock.sendMessage(ctx.chatJid, { text: cartao('ADMINS', admins.map(p=>'𖦹 @'+p.id.split('@')[0])), mentions: admins.map(p=>p.id) }); } catch(e){ await ctx.reply(cartao('ERROR',[e.message.slice(0,300)])); } } };\n`);
escrever('admin', 'listarmembros', `'use strict';\nmodule.exports = { name: 'listarmembros', aliases: [], category: 'admin', adminOnly: true, groupOnly: true, execute: async (ctx) => { const { cartao } = require('../../sistema/identidade-visual'); try { const m = await ctx.sock.groupMetadata(ctx.chatJid); await ctx.reply(cartao('MEMBROS', ['𖦹 Total: ' + m.participants.length])); } catch(e){ await ctx.reply(cartao('ERROR',[e.message.slice(0,300)])); } } };\n`);
simples('admin', 'regrasgrupo', [], 'REGRAS', `['Use ' + ctx.prefix + 'regras']`);

// dono extras
simples('dono', 'sairgrupos', [], 'SAIR DOS GRUPOS', `['Use com confirmação do proprietário.']`);
escrever('dono', 'desligar', `'use strict';\nmodule.exports = { name: 'desligar', aliases: [], category: 'dono', ownerOnly: true, execute: async (ctx) => { await ctx.reply('『 改 善 』 K A I Z E N\\n\\n𖦹 SHUTDOWN\\n\\nDesligando...'); setTimeout(() => process.exit(0), 600); } };\n`);

console.log('Extras gerados.');
