/* ── Voidex Browser · app.js ── */

/* ─── State ─── */
const state = {
  tabs: [],
  activeTab: null,
  sidebarOpen: false,
  bookmarks: JSON.parse(localStorage.getItem('voidex_bookmarks') || '[]'),
};

/* ─── Tab factory ─── */
function createTab(url = '', title = 'New Tab') {
  return {
    id: Date.now() + Math.random(),
    url,
    title,
    favicon: '&#127760;',
    history: [],
    historyIndex: -1,
  };
}

/* ─── Init ─── */
window.addEventListener('DOMContentLoaded', () => {
  updateClock();
  setInterval(updateClock, 1000);
  renderBookmarks();
  const first = createTab();
  state.tabs.push(first);
  activateTab(first.id);
  renderTabs();
  document.getElementById('homeInput').focus();
});

/* ─── Clock ─── */
function updateClock() {
  const now = new Date();
  const h = now.getHours().toString().padStart(2,'0');
  const m = now.getMinutes().toString().padStart(2,'0');
  document.getElementById('clock').textContent = `${h}:${m}`;
}

/* ─── Tab management ─── */
function newTab(url = '') {
  const tab = createTab(url);
  state.tabs.push(tab);
  activateTab(tab.id);
  renderTabs();
  if (!url) showHome();
}

function closeTab(id) {
  const idx = state.tabs.findIndex(t => t.id === id);
  if (state.tabs.length === 1) {
    // last tab — reset to home
    state.tabs[0].url = '';
    state.tabs[0].title = 'New Tab';
    activateTab(state.tabs[0].id);
    renderTabs();
    showHome();
    return;
  }
  state.tabs.splice(idx, 1);
  if (state.activeTab === id) {
    const next = state.tabs[Math.min(idx, state.tabs.length - 1)];
    activateTab(next.id);
  }
  renderTabs();
}

function activateTab(id) {
  state.activeTab = id;
  const tab = state.tabs.find(t => t.id === id);
  if (!tab) return;
  renderTabs();
  if (tab.url) {
    setFrameUrl(tab.url);
  } else {
    showHome();
  }
  updateUrlBar(tab.url);
  updateNavBtns();
}

function activeTab() {
  return state.tabs.find(t => t.id === state.activeTab);
}

function renderTabs() {
  const scroll = document.getElementById('tabsScroll');
  scroll.innerHTML = '';
  state.tabs.forEach(tab => {
    const el = document.createElement('div');
    el.className = 'tab' + (tab.id === state.activeTab ? ' active' : '');
    el.innerHTML = `
      <span class="tab-favicon">${tab.favicon}</span>
      <span class="tab-title">${escHtml(tab.title)}</span>
      <span class="tab-close" title="Close tab">&#215;</span>
    `;
    el.addEventListener('click', (e) => {
      if (e.target.classList.contains('tab-close')) {
        closeTab(tab.id);
      } else {
        activateTab(tab.id);
      }
    });
    scroll.appendChild(el);
  });
}

/* ─── Navigation ─── */
function navigate() {
  const raw = document.getElementById('urlInput').value.trim();
  if (!raw) return;
  const url = resolveUrl(raw);
  loadUrl(url);
}

function loadUrl(url) {
  const tab = activeTab();
  if (!tab) return;
  tab.url = url;
  // push to history
  if (tab.historyIndex < tab.history.length - 1) {
    tab.history = tab.history.slice(0, tab.historyIndex + 1);
  }
  tab.history.push(url);
  tab.historyIndex = tab.history.length - 1;
  setFrameUrl(url);
  updateUrlBar(url);
  updateNavBtns();
  setStatus('Loading…');
}

function setFrameUrl(url) {
  const frame = document.getElementById('browserFrame');
  const home  = document.getElementById('homeScreen');
  home.classList.add('hidden');
  frame.classList.remove('visible');
  showLoadingBar();
  frame.src = url;
  // Update tab title from URL
  const tab = activeTab();
  if (tab) {
    try {
      const parsed = new URL(url);
      tab.title = parsed.hostname.replace('www.','');
    } catch {
      tab.title = url.slice(0,30);
    }
    renderTabs();
  }
  setIconForUrl(url);
}

function showHome() {
  const frame = document.getElementById('browserFrame');
  const home  = document.getElementById('homeScreen');
  frame.classList.remove('visible');
  frame.src = 'about:blank';
  home.classList.remove('hidden');
  updateUrlBar('');
  document.getElementById('urlIcon').className = 'url-icon secure';
  document.getElementById('urlIcon').textContent = '🏠';
  const tab = activeTab();
  if (tab) { tab.title = 'New Tab'; renderTabs(); }
  setStatus('Ready');
  setTimeout(() => document.getElementById('homeInput').focus(), 100);
}

function setIconForUrl(url) {
  const icon = document.getElementById('urlIcon');
  if (url.startsWith('https://')) {
    icon.className = 'url-icon secure';
    icon.innerHTML = '&#128274;';
  } else if (url.startsWith('http://')) {
    icon.className = 'url-icon insecure';
    icon.innerHTML = '&#9888;';
  } else {
    icon.className = 'url-icon';
    icon.innerHTML = '&#127760;';
  }
}

/* iframe load events */
document.addEventListener('DOMContentLoaded', () => {
  const frame = document.getElementById('browserFrame');
  frame.addEventListener('load', () => {
    if (!frame.src || frame.src === 'about:blank') return;
    frame.classList.add('visible');
    hideLoadingBar();
    setStatus('Done');
    // try to read title (works when same-origin, silently fails otherwise)
    try {
      const t = frame.contentDocument?.title;
      if (t) {
        const tab = activeTab();
        if (tab) { tab.title = t.slice(0,40); renderTabs(); }
      }
    } catch(_) {}
  });
  frame.addEventListener('error', () => {
    hideLoadingBar();
    setStatus('Failed to load');
  });
});

/* ─── Loading bar ─── */
let loadTimer = null;
function showLoadingBar() {
  const overlay = document.getElementById('loadingOverlay');
  const bar = document.getElementById('loadingBar');
  overlay.classList.add('active');
  bar.style.width = '0%';
  let p = 0;
  clearInterval(loadTimer);
  loadTimer = setInterval(() => {
    p += Math.random() * 15;
    if (p > 88) p = 88;
    bar.style.width = p + '%';
  }, 200);
}
function hideLoadingBar() {
  const bar = document.getElementById('loadingBar');
  bar.style.width = '100%';
  clearInterval(loadTimer);
  setTimeout(() => {
    document.getElementById('loadingOverlay').classList.remove('active');
    bar.style.width = '0%';
  }, 300);
}

/* ─── Back / Forward / Reload ─── */
function navBack() {
  const tab = activeTab();
  if (!tab || tab.historyIndex <= 0) return;
  tab.historyIndex--;
  tab.url = tab.history[tab.historyIndex];
  setFrameUrl(tab.url);
  updateUrlBar(tab.url);
  updateNavBtns();
}
function navForward() {
  const tab = activeTab();
  if (!tab || tab.historyIndex >= tab.history.length - 1) return;
  tab.historyIndex++;
  tab.url = tab.history[tab.historyIndex];
  setFrameUrl(tab.url);
  updateUrlBar(tab.url);
  updateNavBtns();
}
function navReload() {
  const frame = document.getElementById('browserFrame');
  if (frame.src && frame.src !== 'about:blank') {
    frame.src = frame.src;
    showLoadingBar();
    setStatus('Reloading…');
  }
}
function goHome() {
  const tab = activeTab();
  if (tab) { tab.url = ''; }
  showHome();
  updateNavBtns();
}

function updateNavBtns() {
  const tab = activeTab();
  document.getElementById('backBtn').disabled = !tab || tab.historyIndex <= 0;
  document.getElementById('fwdBtn').disabled  = !tab || tab.historyIndex >= (tab.history.length - 1);
}

/* ─── URL bar helpers ─── */
function updateUrlBar(url) {
  document.getElementById('urlInput').value = url || '';
  setIconForUrl(url || '');
}
function urlKeydown(e) {
  if (e.key === 'Enter') navigate();
  if (e.key === 'Escape') document.getElementById('urlInput').blur();
}
function urlFocus() {
  document.getElementById('urlInput').select();
}
function urlBlur() {}

function resolveUrl(raw) {
  // If it looks like a URL, prefix https; otherwise Google search with igu
  if (/^https?:\/\//i.test(raw)) return raw;
  if (/^[\w-]+\.[\w]{2,}(\/|$)/i.test(raw)) return 'https://' + raw;
  // Search via Google (igu=1 bypasses iframe block)
  return 'https://www.google.com/search?igu=1&q=' + encodeURIComponent(raw);
}

/* ─── Home search ─── */
function searchFromHome() {
  const q = document.getElementById('homeInput').value.trim();
  if (!q) return;
  loadUrl(resolveUrl(q));
}
function homeKeydown(e) {
  if (e.key === 'Enter') searchFromHome();
}

/* ─── Sidebar / Bookmarks ─── */
function toggleSidebar() {
  state.sidebarOpen = !state.sidebarOpen;
  document.getElementById('sidebar').classList.toggle('open', state.sidebarOpen);
}

function addBookmark() {
  const tab = activeTab();
  if (!tab || !tab.url) { alert('No page loaded to bookmark.'); return; }
  const label = tab.title || tab.url;
  const bm = { label, url: tab.url, icon: '&#127760;' };
  state.bookmarks.push(bm);
  saveBookmarks();
  renderBookmarks();
}

function renderBookmarks() {
  const list = document.getElementById('bookmarkList');
  list.innerHTML = '';
  if (state.bookmarks.length === 0) {
    list.innerHTML = '<div style="padding:12px 8px;font-size:12px;color:var(--muted2);">No bookmarks yet.</div>';
    return;
  }
  state.bookmarks.forEach((bm, i) => {
    const el = document.createElement('div');
    el.className = 'bookmark-item';
    el.innerHTML = `<span class="bookmark-icon">${bm.icon}</span><span class="bookmark-label" title="${escHtml(bm.url)}">${escHtml(bm.label)}</span>`;
    el.addEventListener('click', () => loadUrl(bm.url));
    el.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      if (confirm(`Remove bookmark "${bm.label}"?`)) {
        state.bookmarks.splice(i, 1);
        saveBookmarks();
        renderBookmarks();
      }
    });
    list.appendChild(el);
  });
}

function saveBookmarks() {
  localStorage.setItem('voidex_bookmarks', JSON.stringify(state.bookmarks));
}

/* ─── Fullscreen ─── */
function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen().catch(() => {});
  }
}
document.addEventListener('fullscreenchange', () => {
  document.getElementById('browserShell').classList.toggle('fullscreen', !!document.fullscreenElement);
});

/* ─── Status bar ─── */
function setStatus(msg) {
  document.getElementById('statusLeft').textContent = msg;
}

/* ─── Utils ─── */
function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

/* ─── Keyboard shortcuts ─── */
document.addEventListener('keydown', (e) => {
  const ctrl = e.ctrlKey || e.metaKey;
  if (ctrl && e.key === 't') { e.preventDefault(); newTab(); }
  if (ctrl && e.key === 'w') { e.preventDefault(); closeTab(state.activeTab); }
  if (ctrl && e.key === 'l') { e.preventDefault(); const el = document.getElementById('urlInput'); el.focus(); el.select(); }
  if (ctrl && e.key === 'r') { e.preventDefault(); navReload(); }
  if (ctrl && e.shiftKey && e.key === 'B') { e.preventDefault(); toggleSidebar(); }
  if (e.key === 'F11') { e.preventDefault(); toggleFullscreen(); }
  if (ctrl && e.key === 'd') { e.preventDefault(); addBookmark(); }
  // Ctrl+Tab / Ctrl+Shift+Tab to cycle tabs
  if (ctrl && e.key === 'Tab') {
    e.preventDefault();
    const idx = state.tabs.findIndex(t => t.id === state.activeTab);
    const next = e.shiftKey
      ? state.tabs[(idx - 1 + state.tabs.length) % state.tabs.length]
      : state.tabs[(idx + 1) % state.tabs.length];
    activateTab(next.id);
  }
});
