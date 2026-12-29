# Instalação no Termux — Kaizen Bot

O manual completo está no arquivo `tutorial.txt` da raiz do projeto.

```bash
pkg update && pkg upgrade -y
pkg install nodejs-lts ffmpeg git -y
unzip KAIZEN-BOT-COMPLETO.zip
cd KAIZEN-BOT
npm install
npm start
```

Depois configure `sistema/config.json` (`ownerNumber`) e pareie com o código de 8 dígitos.
