# 🎵 Melodia

Aplicativo de música gratuito para Windows estilo Youtube Music, com interface moderna, player completo e tema elegante, utilizando API para busca e reprodução de músicas em alta qualidade.

## ✨ Funcionalidades

- 🔍 Busca de músicas — encontre qualquer música rapidamente
- 🎵 Alta qualidade — streaming de áudio com boa qualidade
- ▶️ Player completo — play/pause, próxima, anterior, shuffle e repeat
- ❤️ Favoritos — salve suas músicas preferidas
- 📋 Playlists personalizadas — crie e organize suas próprias playlists
- 🕐 Histórico — veja as últimas músicas tocadas
- 📝 Letras — exibição automática de letras das músicas
- 🎨 Interface moderna — design inspirado em players de streaming
- ⌨️ Atalhos de teclado — controle rápido do player
- 🪟 Aplicativo desktop — rodando via Electron com janela customizada

## 🚀 Como rodar (desenvolvimento)

Pré-requisitos: **Node.js 18+** instalado ([baixar aqui](https://nodejs.org/))

```bash

# 1. Instalar dependências

npm install

# 2. Rodar o app

npm start
```

📦 Como gerar o instalador (.exe) Windows

```bash
# Gera um instalador NSIS na pasta dist/
npm run build
```

O arquivo de instalação ficará em dist/ e pode ser executado como um app normal no Windows.

## 🗂️ Estrutura do projeto

```
melodia/
├── main.js              # Processo principal Electron
├── preload.js           # Bridge segura (main ↔ renderer)
├── package.json
└── src/
    ├── index.html       # Interface principal
    ├── css/
    │   └── style.css    # Estilos do app
    ├── js/
    │   ├── app.js      # Controller principal
    │   ├── player.js   # Sistema de reprodução
    │   ├── views.js    # Renderização da UI
    │   └── storage.js  # Dados locais (favoritos, playlists)
    └── assets/         # Ícones e recursos
```

## 🔧 Tecnologias utilizadas

- ⚡ Electron — aplicativo desktop com interface customizada
- 📺 YouTube scraping — busca de músicas via resultados do YouTube
- 🎧 youtube-dl-exec — extração de stream de áudio
- 📝 Lyrics API (lyrics.ovh) — busca de letras de músicas
- 💾 electron-store — armazenamento local de dados (volume, preferências)
- 🗂️ Storage local — sistema próprio de playlists e favoritos

## ⚠️ Avisos importantes

1. Este projeto é voltado para uso pessoal/educacional
2. Algumas APIs podem mudar ou ficar indisponíveis
3. Adicione um icon.ico antes de gerar o build

## 🎨 Personalização de tema

As cores ficam em src/css/style.css:

```css
  --pink-primary: #a855f7;       /* Roxo Elétrico */
  --pink-bright: #c084fc;        /* Roxo Brilhante */
  --pink-soft: #e9d5ff;          /* Roxo Suave */
  --pink-deep: #7e22ce;          /* Roxo Escuro */
```

## ⌨️ Atalhos

| Tecla | Ação |
|-------|------|
| `Espaço` | Play / Pause |
| `Ctrl + →` | Próxima música |
| `Ctrl + ←` | Música anterior |

---