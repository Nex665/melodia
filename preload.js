const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  addTrackToPlaylist: (id, track) => ipcRenderer.invoke('add-track-to-playlist', id, track),
  addToPlaylist: (playlistId, track) => ipcRenderer.invoke('add-to-playlist', playlistId, track),
  getPlaylists: () => ipcRenderer.invoke('get-playlists'),
  removeFromPlaylist: (playlistId, id, trackId) => ipcRenderer.invoke('remove-from-playlist', playlistId, id, trackId),
  searchSongs: (query) => ipcRenderer.invoke('search-songs', query),
  getStreamUrl: (track) => ipcRenderer.invoke('get-stream-url', track),
  getLyrics: (title, author) => ipcRenderer.invoke('get-lyrics', { title, author }),
  storeGet: (key) => ipcRenderer.invoke('store-get', key),
  storeSet: (key, value) => ipcRenderer.invoke('store-set', key, value),
  storeDelete: (key) => ipcRenderer.invoke('store-delete', key),
  minimize: () => ipcRenderer.send('window-minimize'),
  maximize: () => ipcRenderer.send('window-maximize'),
  getVolume: () => ipcRenderer.invoke('get-volume'),
  saveVolume: (v) => ipcRenderer.invoke('save-volume', v),
  close: () => ipcRenderer.send('window-close')
});