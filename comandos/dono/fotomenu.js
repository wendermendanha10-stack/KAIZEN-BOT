'use strict';
module.exports = {
  name: 'fotomenu',
  aliases: ['fotomenup', 'setmenu'],
  category: 'dono',
  ownerOnly: true,
  execute: async (ctx) => {
    const fs = require('fs');
    const path = require('path');
    const { cartao } = require('../../sistema/identidade-visual');
    const alvo = ctx.quotedMsg || ctx.msg;
    const tipo = require('../../sistema/midia').extrairMensagem(alvo);
    if (!tipo || !tipo.imageMessage) {
      return ctx.reply(cartao('FOTO MENU', ['Responda a uma imagem com o comando.', `Uso: ${ctx.prefix}fotomenu (respondendo a uma imagem)`]));
    }
    const buf = await require('../../sistema/midia').baixarBuffer(ctx.sock, alvo).catch(() => null);
    if (!buf || !buf.length) {
      return ctx.reply(cartao('FOTO MENU', ['Não consegui baixar a imagem respondida.']));
    }
    // Valida formato de imagem (JPEG/PNG/WebP) antes de salvar.
    const ehJpeg = buf[0] === 0xff && buf[1] === 0xd8;
    const ehPng = buf[0] === 0x89 && buf[1] === 0x50;
    const ehWebp = buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP';
    if (!ehJpeg && !ehPng && !ehWebp) {
      return ctx.reply(cartao('FOTO MENU', ['O arquivo respondido não é uma imagem válida (use JPG, PNG ou WebP).']));
    }
    if (buf.length > 5 * 1024 * 1024) {
      return ctx.reply(cartao('FOTO MENU', ['Imagem muito grande (máx. 5 MB).']));
    }
    const dir = path.join(__dirname, '../../assets/menus');
    fs.mkdirSync(dir, { recursive: true });
    const destino = path.join(dir, 'menu.jpg');
    // Backup da anterior para nao perder em caso de erro de escrita.
    try { if (fs.existsSync(destino)) fs.copyFileSync(destino, destino + '.bak'); } catch {}
    fs.writeFileSync(destino, buf);
    await ctx.react('✅').catch(() => {});
    return ctx.reply(cartao('FOTO MENU', ['Foto do menu atualizada com sucesso.', 'Ela persiste após reiniciar o bot.']));
  }
};
