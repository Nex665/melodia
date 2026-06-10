const { app, BrowserWindow, ipcMain, shell } = require('electron');
const Storage = require('./src/js/storage.js');
const YouTubedl = require('youtube-dl-exec');
const path = require('path');
const Store = require('electron-store');
const store = new Store();

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400, height: 860, minWidth: 1000, minHeight: 600,
    frame: false, backgroundColor: '#1a0d14',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false, contextIsolation: true,
    },
  });

  mainWindow.loadFile('src/index.html');
  
  // mainWindow.webContents.openDevTools();

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  // Controles de janela aqui dentro para garantir que mainWindow existe
  ipcMain.on('window-minimize', () => mainWindow.minimize());
  ipcMain.on('window-maximize', () => {
    if (mainWindow.isMaximized()) mainWindow.unmaximize();
    else mainWindow.maximize();
  });
  ipcMain.on('window-close', () => mainWindow.close());
}

// ===== HANDLERS (Registrados globalmente para evitar duplicidade) =====

ipcMain.handle('add-to-playlist', async (event, playlistId, track) => {
    return await Storage.addToPlaylist(playlistId, track);
});

ipcMain.handle('remove-from-playlist', async (event, playlistId, trackId) => {
    return await Storage.removeFromPlaylist(playlistId, trackId);
});

ipcMain.handle('get-playlists', async () => {
    return await Storage.getPlaylists();
});

ipcMain.handle('store-get', async (event, key) => {
    try { return store.get(key); } catch (err) { return null; }
});

ipcMain.handle('store-set', async (event, key, value) => {
    try { store.set(key, value); return true; } catch (err) { return false; }
});

ipcMain.handle('store-delete', async (event, key) => {
    try { store.delete(key); return true; } catch (err) { return false; }
});

ipcMain.handle('get-volume', async () => {
    try { const v = store.get('player-volume'); return v !== undefined ? v : 0.7; } catch (e) { return 0.7; }
});

ipcMain.handle('save-volume', async (event, valor) => {
    try { store.set('player-volume', valor); return true; } catch (e) { return false; }
});

ipcMain.handle('search-songs', async (event, query) => {
    const termo = query && query.trim() !== "" ? `${query} music` : "Top Hits Music 2026";
    try {
        const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(termo)}`;
        const response = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
        const html = await response.text();
        const match = html.match(/ytInitialData\s*=\s*({.+?});/);
        if (!match) return [];
        const data = JSON.parse(match[1]);
        const contents = data.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents?.[0]?.itemSectionRenderer?.contents;
        if (!contents || !Array.isArray(contents)) return [];
        return contents.filter(item => item.videoRenderer?.videoId).map(item => {
            const video = item.videoRenderer;
            return {
                id: video.videoId,
                title: video.title?.runs?.[0]?.text?.replace(/(Official Video|Official Music Video|Vídeo Oficial|Áudio Oficial|Lyrics|Clipe Oficial)/gi, '').trim() || 'Música',
                author: video.ownerText?.runs?.[0]?.text || 'Artista',
                thumbnail: video.thumbnail?.thumbnails?.pop()?.url || ""
            };
        }).slice(0, 15);
    } catch (err) { return []; }
});

ipcMain.handle('get-stream-url', async (event, track) => {
    try {
        const formato = await YouTubedl(`https://www.youtube.com/watch?v=${track.id}`, { dumpSingleJson: true });
        const audio = formato.formats.find(f => f.vcodec === 'none' && f.acodec !== 'none');
        return { url: audio?.url || `https://instasaved.net/api/youtube/stream?id=${track.id}` };
    } catch (err) { return { url: `https://instasaved.net/api/youtube/stream?id=${track.id}` }; }
});

ipcMain.handle('get-lyrics', async (event, { title, author }) => {
    try {
        const res = await fetch(`https://api.lyrics.ovh/v1/${encodeURIComponent(author)}/${encodeURIComponent(title)}`);
        const data = await res.json();
        return data.lyrics ? { lyrics: data.lyrics } : { error: 'Letra não encontrada' };
    } catch (err) { return { error: 'Não foi possível buscar a letra' }; }
});

app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });