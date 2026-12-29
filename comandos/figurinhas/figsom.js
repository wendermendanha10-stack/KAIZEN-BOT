'use strict';
/**
 * figsom — transforma audio/video respondido em figurinha COM SOM (sticker + audio).
 * Fluxo: baixa a midia -> extrai/comprime o audio com FFmpeg (ffmpeg-static) ->
 * gera o webp 512x512 -> envia { sticker, sound } compativel com o WhatsApp.
 * Limites: video ate 30s (usa ate 10s), audio ate 30s; saida webp < 1 MB.
 */
module.exports = {
  name: 'figsom',
  aliases: ['figcomsom', 'stickersom', 'audfig'],
  category: 'figurinhas',
  execute: async (ctx) => {
    const fs = require('fs');
    const M = require('../../sistema/midia');
    const { cartao } = require('../../sistema/identidade-visual');
    const alvo = ctx.quotedMsg || ctx.msg;
    const tipo = M.extrairMensagem(alvo) || {};
    const ehAudio = Boolean(tipo.audioMessage);
    const ehVideo = Boolean(tipo.videoMessage);
    const ehImagem = Boolean(tipo.imageMessage);
    if (!ehAudio && !ehVideo && !ehImagem) {
      return ctx.reply(cartao('FIGSOM', ['Responda a um áudio, vídeo ou imagem com o comando.', `Uso: ${ctx.prefix}figsom (respondendo à mídia)`]));
    }
    const segundosVideo = tipo.videoMessage?.seconds || 0;
    const segundosAudio = tipo.audioMessage?.seconds || 0;
    if (ehVideo && segundosVideo > 30) {
      return ctx.reply(cartao('FIGSOM', ['Vídeo muito longo (máx. 30s).']));
    }
    if (ehAudio && segundosAudio > 30) {
      return ctx.reply(cartao('FIGSOM', ['Áudio muito longo (máx. 30s).']));
    }
    const buf = await M.baixarBuffer(ctx.sock, alvo).catch(() => null);
    if (!buf || !buf.length) {
      return ctx.reply(cartao('FIGSOM', ['Não consegui baixar a mídia respondida.']));
    }
    let entrada = null, saidaAudio = null;
    try {
      await ctx.react('⏳').catch(() => {});
      const extEntrada = ehAudio ? '.ogg' : ehVideo ? '.mp4' : '.png';
      entrada = M.tmp('figsom-in', extEntrada);
      fs.writeFileSync(entrada, buf);

      // 1) Audio da figurinha (ogg/opus que o WhatsApp aceita), ate 10s.
      let audioBuf = null;
      if (ehAudio || ehVideo) {
        saidaAudio = M.tmp('figsom-audio', '.ogg');
        await M.rodar(['-y', '-i', entrada, '-t', '10', '-vn', '-c:a', 'libopus', '-b:a', '64k', '-ac', '1', '-ar', '16000', saidaAudio], 60000);
        audioBuf = fs.readFileSync(saidaAudio);
        if (!audioBuf.length) throw new Error('FFmpeg não gerou o áudio da figurinha.');
        if (audioBuf.length > 512 * 1024) {
          // Recomprime com bitrate menor para respeitar o limite pratico.
          const saida2 = M.tmp('figsom-audio2', '.ogg');
          await M.rodar(['-y', '-i', entrada, '-t', '10', '-vn', '-c:a', 'libopus', '-b:a', '32k', '-ac', '1', '-ar', '16000', saida2], 60000);
          audioBuf = fs.readFileSync(saida2);
          try { fs.unlinkSync(saida2); } catch {}
        }
      }

      // 2) Imagem da figurinha 512x512 (video/imagem -> webp; audio puro -> capa do menu).
      let stickerBuf;
      if (ehAudio) {
        const capa = require('../../sistema/identidade-visual').bufferImagemMenu();
        const base = capa && capa.length ? capa : buf;
        stickerBuf = await M.stickerDeBuffer(base, { video: false });
      } else {
        stickerBuf = await M.stickerDeBuffer(buf, { video: ehVideo, duracao: ehVideo ? Math.min(segundosVideo || 5, 10) : undefined });
      }

      const conteudo = { sticker: stickerBuf };
      if (audioBuf) conteudo.sound = audioBuf;
      await ctx.sock.sendMessage(ctx.chatJid, conteudo, { quoted: ctx.msg });
      await ctx.react('✅').catch(() => {});
    } catch (e) {
      await ctx.react('❌').catch(() => {});
      return ctx.reply(cartao('ERROR', ['Falha ao criar a figurinha com som.', String(e.message || e).slice(0, 300)]));
    } finally {
      try { if (entrada) fs.unlinkSync(entrada); } catch {}
      try { if (saidaAudio) fs.unlinkSync(saidaAudio); } catch {}
    }
  }
};
