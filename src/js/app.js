// ===== FUNÇÃO UTILITÁRIA DE PROTEÇÃO =====
function escapeHtml(string) {
  const matchHtmlRegExp = /["'&<>]/;
  const str = '' + string;
  const match = matchHtmlRegExp.exec(str);
  if (!match) return str;
  let escape;
  let html = '';
  let index = 0;
  let lastIndex = 0;
  for (index = match.index; index < str.length; index++) {
    switch (str.charCodeAt(index)) {
      case 34: escape = '&quot;'; break; // "
      case 38: escape = '&amp;'; break;  // &
      case 39: escape = '&#39;'; break;  // '
      case 60: escape = '&lt;'; break;   // <
      case 62: escape = '&gt;'; break;   // >
      default: continue;
    }
    if (lastIndex !== index) html += str.substring(lastIndex, index);
    lastIndex = index + 1;
    html += escape;
  }
  return lastIndex !== index ? html + str.substring(lastIndex, index) : html;
}

// ===== APP CONTROLLER =====
const App = {
  async init() {
    if (typeof Player !== 'undefined' && typeof Player.init === 'function') {
      Player.init();
    }
    if (typeof Views !== 'undefined' && typeof Views.init === 'function') {
      Views.init();
    }

    // Controles da Janela (Window controls)
    document.getElementById('btn-minimize').addEventListener('click', () => window.api.minimize());
    document.getElementById('btn-maximize').addEventListener('click', () => window.api.maximize());
    document.getElementById('btn-close').addEventListener('click', () => window.api.close());

    // Navegação da Barra Lateral (Sidebar nav)
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', () => Views.render(item.dataset.view));
    });

    // Botão de "+" na barra lateral para abrir o modal de nova playlist
    const btnNewPlaylist = document.getElementById('btn-new-playlist');
    if (btnNewPlaylist) {
      btnNewPlaylist.addEventListener('click', () => this.showNewPlaylistModal());
    }

    // Botões internos do modal de playlist (Criar e Cancelar)
    const btnCancel = document.getElementById('cancel-playlist');
    if (btnCancel) {
      btnCancel.addEventListener('click', () => this.hideNewPlaylistModal());
    }

    const btnCreate = document.getElementById('create-playlist');
    if (btnCreate) {
      btnCreate.addEventListener('click', () => this.createPlaylist());
    }

    // Criar playlist apertando Enter dentro do input do modal
    const playlistInput = document.getElementById('new-playlist-name');
    if (playlistInput) {
      playlistInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') this.createPlaylist();
      });
    }

    // Controle da barra de busca apenas via Enter
    const searchInput = document.getElementById('search-input');
let debounceTimer;

if (searchInput) {
  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.trim();

    // 1. Limpa o temporizador anterior para não buscar a cada letra
    clearTimeout(debounceTimer);

    // 2. Define um atraso de 500ms antes de disparar a busca
    debounceTimer = setTimeout(() => {
      if (!query) {
        Views.render('home');
      } else {
        Views.render('search', query);
      }
    }, 500);
  });

  // 3. Opcional: Se você ainda quiser o 'Enter' para busca imediata
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      clearTimeout(debounceTimer); // Cancela o atraso se der Enter
      const query = e.target.value.trim();
      if (query) {
        Views.render('search', query);
      }
    }
  });
}

    // Carregar e listar as playlists na sidebar ao iniciar
    await this.loadPlaylists();

    // Render inicial na Home
    await Views.render('home');
  },

  async loadPlaylists() {
    const list = document.getElementById('playlists-list');
    if (!list) return;
    const playlists = await window.api.storeGet('playlists') || [];
    
    list.innerHTML = playlists.map(p => `
      <div class="playlist-item" data-playlist-id="${p.id}">
        <div class="playlist-icon">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 18V5l12-2v13" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
        </div>
        <div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(p.name)}</div>
      </div>
    `).join('');

    // Adiciona o evento de clique para abrir cada playlist listada
    list.querySelectorAll('[data-playlist-id]').forEach(el => {
      el.addEventListener('click', () => Views.render('playlist', el.dataset.playlistId));
    });
  },

  showNewPlaylistModal() {
    const modal = document.getElementById('modal-playlist');
    if (modal) modal.classList.remove('hidden');
    const input = document.getElementById('new-playlist-name');
    if (input) {
      input.value = '';
      setTimeout(() => input.focus(), 50);
    }
  },

  hideNewPlaylistModal() {
    const modal = document.getElementById('modal-playlist');
    if (modal) modal.classList.add('hidden');
  },

  async createPlaylist() {
    const input = document.getElementById('new-playlist-name');
    if (!input) return;
    const name = input.value.trim();
    if (!name) return;
    
    let playlists = await window.api.storeGet('playlists') || [];
    const newPl = { id: 'pl_' + Date.now(), name: name, tracks: [] };
    playlists.push(newPl);
    await window.api.storeSet('playlists', playlists);

    this.hideNewPlaylistModal();
    await this.loadPlaylists();
    
    if (typeof showToast === 'function') showToast(`Playlist "${name}" criada`);
    Views.render('playlist', newPl.id);
  }
};

document.addEventListener('DOMContentLoaded', () => {
  App.init();
});