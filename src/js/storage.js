// ===== STORAGE LAYER =====
const isNode = typeof module !== 'undefined' && module.exports;

// Inicializa o store apenas se estiver no Node.js
let store;
if (isNode) {
    const Store = require('electron-store');
    store = new Store();
}

const Storage = {
    // Camada de abstração que decide entre api (browser) e store (node)
    async _get(key) {
        return isNode ? (store.get(key) || []) : (await api.storeGet(key) || []);
    },

    async _set(key, value) {
        return isNode ? store.set(key, value) : await api.storeSet(key, value);
    },

    async getFavorites() { return await this._get('favorites'); },

    async toggleFavorite(track) {
        const favs = await this.getFavorites();
        const idx = favs.findIndex(t => t.id === track.id);
        if (idx >= 0) {
            favs.splice(idx, 1);
            await this._set('favorites', favs);
            return false;
        } else {
            favs.unshift({ ...track, addedAt: Date.now() });
            await this._set('favorites', favs);
            return true;
        }
    },

    async isFavorite(trackId) {
        const favs = await this.getFavorites();
        return favs.some(t => t.id === trackId);
    },

    async getHistory() { return await this._get('history'); },

    async addToHistory(track) {
        let history = await this.getHistory();
        history = history.filter(t => t.id !== track.id);
        history.unshift({ ...track, playedAt: Date.now() });
        history = history.slice(0, 100);
        await this._set('history', history);
    },

    async clearHistory() { await this._set('history', []); },

    async getPlaylists() { return await this._get('playlists'); },

    async createPlaylist(name) {
        const playlists = await this.getPlaylists();
        const playlist = { id: 'pl_' + Date.now(), name, tracks: [], createdAt: Date.now() };
        playlists.push(playlist);
        await this._set('playlists', playlists);
        return playlist;
    },

    async deletePlaylist(id) {
        let playlists = await this.getPlaylists();
        playlists = playlists.filter(p => p.id !== id);
        await this._set('playlists', playlists);
    },

    async renamePlaylist(id, newName) {
        const playlists = await this.getPlaylists();
        const pl = playlists.find(p => p.id === id);
        if (pl) {
            pl.name = newName;
            await this._set('playlists', playlists);
        }
    },

    async addToPlaylist(playlistId, track) {
        const playlists = await this.getPlaylists();
        const pl = playlists.find(p => p.id === playlistId);
        if (pl && !pl.tracks.some(t => t.id === track.id)) {
            pl.tracks.push({ ...track, addedAt: Date.now() });
            await this._set('playlists', playlists);
            return true;
        }
        return false;
    },

    async removeFromPlaylist(playlistId, trackId) {
        const playlists = await this.getPlaylists();
        const pl = playlists.find(p => p.id === playlistId);
        if (pl) {
            pl.tracks = pl.tracks.filter(t => t.id !== trackId);
            await this._set('playlists', playlists);
        }
    },

    async getPlaylist(id) {
        const playlists = await this.getPlaylists();
        return playlists.find(p => p.id === id);
    },
};

if (isNode) {
    module.exports = Storage;
} else {
    window.Storage = Storage;
}