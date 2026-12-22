const state = {
  user: null,
  permissions: new Set(),
  config: {},
  brands: [],
  channels: [],
  roleLabels: {},
  statusLabels: {},
  transitions: {},
  assistantDelegations: [],
  currentPage: 'contents',
  assignments: null
};

let popupLogin = null;

const $ = selector => document.querySelector(selector);
const page = $('#page');

function isAxindoIdUser(user) {
  const authSource = user?.authSource || user?.auth_source;
  return authSource === 'OIDC' || authSource === 'ACCESS';
}

const icons = {
  dashboard: '⌂', calendar: '▦', pipeline: '⌘', request: '＋', task: '✓',
  review: '◎', approval: '◆', upload: '↑', library: '▣', vendor: '◇',
  report: '▤', users: '♙', audit: '≡', settings: '⚙', backup: '↻', profile: '○',
  history: '↺', performance: '↗', progress: '◫', trash: '♲', footage: '▶', video: '▷'
};

const ROLE_MENUS = {
  SUPER_ADMIN: [
    ['Utama', 'calendar', 'Kalender Konten', 'calendar'],
    ['Konten', 'contents', 'Konten', 'video'], ['Konten', 'review-queue', 'Menunggu Review', 'review'],
    ['Konten', 'trash', 'Sampah Konten', 'trash'], ['Sumber Daya', 'raw-footage', 'Raw Footage', 'footage'],
    ['Sumber Daya', 'library', 'Media Library', 'library'],
    ['Sumber Daya', 'vendors', 'Vendor', 'vendor'], ['Analitik', 'reports', 'Laporan & Performa', 'report'],
    ['Administrasi', 'users', 'Pengguna & Akses', 'users'], ['Administrasi', 'audit', 'Audit Log', 'audit'],
    ['Administrasi', 'settings', 'Pengaturan', 'settings'], ['Administrasi', 'backups', 'Backup Data', 'backup'],
    ['Akun', 'profile', 'Profil & Password', 'profile']
  ],
  COORDINATOR: [
    ['Utama', 'calendar', 'Kalender Konten', 'calendar'],
    ['Konten', 'contents', 'Konten', 'video'], ['Konten', 'review-queue', 'Menunggu Review', 'review'],
    ['Sumber Daya', 'raw-footage', 'Raw Footage', 'footage'], ['Sumber Daya', 'library', 'Media Library', 'library'], ['Sumber Daya', 'vendors', 'Vendor', 'vendor'],
    ['Analitik', 'reports', 'Laporan', 'report'], ['Akun', 'settings', 'Pengaturan', 'settings'], ['Akun', 'profile', 'Profil & Password', 'profile']
  ],
  VENDOR: [
    ['Konten', 'contents', 'Konten Saya', 'video'],
    ['Konten', 'calendar', 'Jadwal', 'calendar'],
    ['Sumber Daya', 'raw-footage', 'Raw Footage', 'footage'], ['Sumber Daya', 'library', 'Media Library', 'library'],
    ['Akun', 'profile', 'Profil', 'profile']
  ],
  UPLOADER: [
    ['Konten', 'ready', 'Tugas Upload', 'upload'],
    ['Konten', 'calendar', 'Jadwal Upload', 'calendar'], ['Riwayat', 'publication-history', 'Riwayat Publikasi', 'history'],
    ['Sumber Daya', 'library', 'Media Library', 'library'], ['Akun', 'profile', 'Profil', 'profile']
  ],
  ASSISTANT_COORDINATOR: [
    ['Utama', 'calendar', 'Kalender Konten', 'calendar'],
    ['Konten', 'contents', 'Konten', 'video'], ['Konten', 'review-queue', 'Review Vendor', 'review'], ['Konten', 'ready', 'Tugas Upload', 'upload'],
    ['Sumber Daya', 'raw-footage', 'Raw Footage', 'footage'], ['Sumber Daya', 'library', 'Media Library', 'library'],
    ['Akun', 'profile', 'Profil', 'profile']
  ],
  MANAGEMENT: [
    ['Utama', 'calendar', 'Kalender', 'calendar'],
    ['Konten', 'approval-queue', 'Approval Saya', 'approval'], ['Konten', 'progress', 'Ringkasan Progres', 'progress'], ['Konten', 'trash', 'Sampah Konten', 'trash'], ['Analitik', 'reports', 'Performa Konten', 'performance'],
    ['Analitik', 'vendors', 'Kinerja Vendor', 'vendor'], ['Sumber Daya', 'raw-footage', 'Raw Footage', 'footage'], ['Sumber Daya', 'library', 'Media Library', 'library'],
    ['Akun', 'profile', 'Profil', 'profile']
  ]
};

const PAGE_META = {
  dashboard: ['Dashboard', 'Ringkasan kerja media'], calendar: ['Kalender Konten', 'Rencana publikasi'],
  contents: ['Konten', 'Upload, review, dan riwayat konten dalam satu tempat'],
  pipeline: ['Pipeline Konten', 'Alur produksi end-to-end'], requests: ['Permintaan Konten', 'Ide dan brief'],
  'instant-videos': ['Konten', 'Upload, review, dan riwayat konten dalam satu tempat'],
  'my-tasks': ['Tugas & Usulan Saya', 'Ide dan produksi Vendor'], revisions: ['Permintaan Revisi', 'Perbaikan yang harus dikerjakan'],
  'review-queue': ['Review Hasil', 'Pemeriksaan hasil produksi oleh Koordinator'], 'review-history': ['Riwayat Review', 'Jejak pemeriksaan'],
  'approval-queue': ['Approval Direksi', 'Persetujuan final melalui link dan PIN'], 'approval-history': ['Riwayat Persetujuan', 'Jejak keputusan'],
  ready: ['Konten Siap Tayang', 'Penjadwalan dan publikasi'], 'publication-history': ['Riwayat Publikasi', 'Bukti konten tayang'],
  'content-history': ['Riwayat Tugas', 'Arsip pekerjaan vendor'], progress: ['Ringkasan Progres', 'Pemantauan seluruh pekerjaan'], trash: ['Sampah Konten', 'Data yang dapat dipulihkan'],
  'raw-footage': ['Raw Footage', 'Foto dan video mentah untuk bahan produksi'],
  library: ['Media Library', 'Aset final dan materi resmi siap digunakan'], vendors: ['Vendor', 'Mitra produksi konten'],
  reports: ['Laporan & Performa', 'Output, SLA, engagement, leads, dan biaya'], users: ['Pengguna & Akses', 'Role dan akun'],
  audit: ['Audit Log', 'Riwayat aktivitas sistem'], settings: ['Pengaturan', 'Branding dan konfigurasi'],
  backups: ['Backup Data', 'Salinan database sistem'], profile: ['Profil & Password', 'Keamanan akun']
};

document.addEventListener('DOMContentLoaded', init);
$('#login-form').addEventListener('submit', login);
$('#oidc-login-button').addEventListener('click', startAccessPopupLogin);
$('#local-login-toggle').addEventListener('click', () => setLocalLoginVisible(true));
$('#logout-button').addEventListener('click', openLogoutChoices);
$('#menu-toggle').addEventListener('click', () => document.body.classList.add('nav-open'));
$('#nav-close').addEventListener('click', closeNavigation);
$('#nav-backdrop').addEventListener('click', closeNavigation);
$('#theme-toggle').addEventListener('click', toggleTheme);
$('#notifications-button').addEventListener('click', showNotifications);
document.querySelectorAll('[data-close-modal]').forEach(button => button.addEventListener('click', closeModal));
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (document.querySelector('.media-preview-overlay')) closeMediaPreview();
  else closeModal();
});
window.addEventListener('message', handlePopupLoginMessage);

async function init() {
  applySavedTheme();
  setLoading(true);
  try {
    const config = await api('/api/public/config');
    applyConfig(config);
    configureLogin(config.auth);
    const redirectedHandoff = await completeRedirectedAccessHandoff();
    await bootstrap();
    showApp();
    await openPage(homePage());
    if (redirectedHandoff) {
      toast('Login AXINDO ID berhasil.');
      window.setTimeout(() => window.close(), 500);
    }
  } catch (error) {
    if (error.status !== 401) toast(error.message, true);
    showLogin();
  } finally {
    showSsoError();
    setLoading(false);
  }
}

async function api(url, options = {}) {
  const request = { method: options.method || 'GET', headers: { ...(options.headers || {}) }, credentials: 'same-origin' };
  if (options.body instanceof FormData) request.body = options.body;
  else if (options.body !== undefined) {
    request.headers['Content-Type'] = 'application/json';
    request.body = JSON.stringify(options.body);
  }
  const response = await fetch(url, request);
  const type = response.headers.get('content-type') || '';
  const payload = type.includes('application/json') ? await response.json() : await response.text();
  if (!response.ok) {
    const error = new Error(payload?.error || `Permintaan gagal (${response.status}).`);
    error.status = response.status;
    if (response.status === 401) showLogin();
    throw error;
  }
  return payload;
}

async function login(event) {
  event.preventDefault();
  setLoading(true);
  try {
    await api('/api/auth/login', { method: 'POST', body: { username: $('#login-username').value, password: $('#login-password').value } });
    $('#login-password').value = '';
    await bootstrap();
    showApp();
    await openPage(homePage());
  } catch (error) { toast(error.message, true); }
  finally { setLoading(false); }
}

function openLogoutChoices() {
  openModal('Pilih cara keluar', `
    <section class="logout-choice-list">
      <p class="muted">Pilih apakah sesi AXINDO Access juga ingin diakhiri.</p>
      <button class="logout-choice logout-choice-primary" type="button" data-logout-scope="axindo">
        <span class="logout-choice-icon">⇥</span><span><strong>Keluar dari AXINDO</strong><small>Keluar dari Media Hub dan akhiri sesi AXINDO Access.</small></span>
      </button>
      <button class="logout-choice" type="button" data-logout-scope="local">
        <span class="logout-choice-icon">↪</span><span><strong>Keluar dari aplikasi ini saja</strong><small>Sesi aplikasi AXINDO lain tetap aktif.</small></span>
      </button>
    </section>
  `, 'Keamanan akun');
  document.querySelectorAll('[data-logout-scope]').forEach(button => {
    button.addEventListener('click', () => logout(button.dataset.logoutScope));
  });
}

async function logout(scope = 'local') {
  closeModal();
  setLoading(true);
  let result = null;
  try { result = await api('/api/auth/logout', { method: 'POST', body: { scope } }); } catch {}
  state.user = null;
  if (result?.logoutUrl) {
    window.location.assign(result.logoutUrl);
    return;
  }
  showLogin();
  toast('Anda telah keluar dari Media Hub.');
  setLoading(false);
}

function configureLogin(auth = {}) {
  const oidcEnabled = Boolean(auth.oidcEnabled);
  const oidcReady = Boolean(auth.accessHandoffReady);
  const localEnabled = auth.localLoginEnabled !== false;
  const oidcArea = $('#oidc-login');
  const oidcButton = $('#oidc-login-button');
  oidcArea.hidden = !oidcEnabled;
  oidcButton.classList.toggle('disabled', !oidcReady);
  oidcButton.setAttribute('aria-disabled', String(!oidcReady));
  oidcButton.disabled = !oidcReady;
  $('#local-login-toggle').hidden = !localEnabled;
  $('#local-login-note').hidden = !oidcEnabled;
  $('#login-description').textContent = oidcEnabled
    ? 'AXINDO ID untuk pengguna internal. Login Personal untuk Super Admin dan Vendor.'
    : 'Gunakan username dan password akun yang diberikan.';
  $('#popup-login-status').textContent = oidcReady
    ? `Login aman melalui ${new URL(auth.accessPortalUrl || 'https://akses.axindo.my.id').hostname}.`
    : 'Konfigurasi AXINDO ID pada server belum lengkap.';
  setLocalLoginVisible(!oidcEnabled && localEnabled || oidcEnabled && !oidcReady && localEnabled);
}

function randomPopupChannel() {
  const bytes = new Uint8Array(24);
  window.crypto.getRandomValues(bytes);
  return `mh_${Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')}`;
}

function randomPopupVerifier() {
  const bytes = new Uint8Array(32);
  window.crypto.getRandomValues(bytes);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

async function popupCodeChallenge(verifier) {
  const digest = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  let binary = '';
  for (const byte of new Uint8Array(digest)) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

function accessHandoffStorageKey(channel) {
  return `media-hub-handoff:${channel}`;
}

async function completeRedirectedAccessHandoff() {
  const params = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  if (params.get('access_handoff') !== '1') return null;

  const channel = String(params.get('channel') || '');
  const code = String(params.get('code') || '');
  const verifier = sessionStorage.getItem(accessHandoffStorageKey(channel)) || '';
  window.history.replaceState({}, document.title, `${window.location.pathname}${window.location.search}`);
  if (!/^mh_[a-f0-9]{48}$/.test(channel)
    || !/^[a-zA-Z0-9_-]{40,200}$/.test(code)
    || !/^[a-zA-Z0-9_-]{43,128}$/.test(verifier)) {
    throw new Error('Kode login dari AXINDO Access tidak valid atau sudah kedaluwarsa.');
  }

  await api('/api/auth/access/complete', { method: 'POST', body: { code, verifier } });
  sessionStorage.removeItem(accessHandoffStorageKey(channel));
  return { channel };
}

async function startAccessPopupLogin() {
  const auth = state.config.auth || {};
  if (!auth.accessHandoffReady) return toast('Koneksi AXINDO Access pada server belum aktif.', true);
  if (popupLogin?.window && !popupLogin.window.closed) {
    popupLogin.window.focus();
    return;
  }

  const channel = randomPopupChannel();
  const verifier = randomPopupVerifier();
  sessionStorage.setItem(accessHandoffStorageKey(channel), verifier);
  const width = Math.min(470, Math.max(360, window.screen.availWidth - 24));
  const height = Math.min(760, Math.max(600, window.screen.availHeight - 48));
  const left = Math.max(0, Math.round((window.screen.availWidth - width) / 2));
  const top = Math.max(0, Math.round((window.screen.availHeight - height) / 2));
  const popup = window.open(
    'about:blank',
    channel,
    `popup=yes,width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes`
  );
  if (!popup) {
    sessionStorage.removeItem(accessHandoffStorageKey(channel));
    return toast('Popup diblokir browser. Izinkan popup untuk Media Hub lalu coba kembali.', true);
  }

  popupLogin = {
    window: popup,
    channel,
    verifier,
    stage: 'preparing',
    accessOrigin: auth.accessPortalOrigin || new URL(auth.accessPortalUrl || 'https://akses.axindo.my.id').origin,
    monitor: window.setInterval(() => {
      const active = popupLogin;
      if (!active || !popup.closed) {
        if (active) active.closedAt = 0;
        return;
      }
      // AXINDO Access closes the popup after delivering its one-time code. Do
      // not cancel the in-flight backend exchange just because it is closed.
      if (active.stage === 'exchange') return;
      if (!active.closedAt) {
        active.closedAt = Date.now();
        return;
      }
      if (Date.now() - active.closedAt < 1500 || active.checkingSession) return;
      active.checkingSession = true;
      api('/api/bootstrap').then(() => finishPopupLogin(true)).catch(() => {
        if (popupLogin === active) finishPopupLogin(false, 'Popup login ditutup sebelum proses selesai.');
      });
    }, 250)
  };
  $('#oidc-login-button').disabled = true;
  $('#popup-login-status').textContent = 'Membuka AXINDO Access…';
  popup.focus();
  try {
    const accessUrl = new URL(auth.accessPortalPopupUrl || 'https://akses.axindo.my.id/handoff?handoff=media-hub');
    accessUrl.searchParams.set('handoff', 'media-hub');
    accessUrl.searchParams.set('channel', channel);
    accessUrl.searchParams.set('return_origin', window.location.origin);
    accessUrl.searchParams.set('code_challenge', await popupCodeChallenge(verifier));
    if (!popupLogin || popup.closed) return;
    popupLogin.stage = 'access';
    popup.location.replace(accessUrl.href);
    $('#popup-login-status').textContent = 'Menunggu login dari AXINDO Access…';
  } catch {
    finishPopupLogin(false, 'Popup AXINDO Access tidak dapat dibuka.');
  }
}

function handlePopupLoginMessage(event) {
  const active = popupLogin;
  if (!active || event.source !== active.window || event.data?.channel !== active.channel) return;

  if (active.stage === 'access') {
    if (event.origin !== active.accessOrigin || event.data?.type !== 'axindo-access-handoff') return;
    if (event.data.status !== 'success') return finishPopupLogin(false, event.data.message || 'Login AXINDO Access gagal.');
    if (!/^[a-zA-Z0-9_-]{40,200}$/.test(String(event.data.code || ''))) {
      return finishPopupLogin(false, 'Kode dari AXINDO Access tidak valid.');
    }
    active.stage = 'exchange';
    $('#popup-login-status').textContent = 'Membuat sesi Media Hub…';
    api('/api/auth/access/complete', {
      method: 'POST', body: { code: event.data.code, verifier: active.verifier }
    }).then(() => finishPopupLogin(true))
      .catch(error => finishPopupLogin(false, error.message || 'Login Media Hub gagal.'));
  }
}

async function finishPopupLogin(success, message = '') {
  const active = popupLogin;
  if (!active) return;
  popupLogin = null;
  window.clearInterval(active.monitor);
  sessionStorage.removeItem(accessHandoffStorageKey(active.channel));
  if (active.window && !active.window.closed) active.window.close();
  $('#oidc-login-button').disabled = !state.config.auth?.accessHandoffReady;

  if (!success) {
    $('#popup-login-status').textContent = 'Login belum berhasil. Silakan coba kembali.';
    if (message) toast(message, true);
    return;
  }

  setLoading(true);
  try {
    await bootstrap();
    showApp();
    await openPage(homePage());
    toast('Login AXINDO ID berhasil.');
  } catch (error) {
    showLogin();
    toast(error.message || 'Sesi Media Hub belum terbentuk.', true);
  } finally {
    setLoading(false);
  }
}

function setLocalLoginVisible(visible) {
  const fields = $('#local-login-fields');
  const enabled = Boolean(visible);
  fields.hidden = !enabled;
  for (const input of fields.querySelectorAll('input')) {
    input.disabled = !enabled;
    input.required = enabled;
  }
  if (enabled && window.matchMedia('(min-width: 861px)').matches) $('#login-username').focus();
}

function showSsoError() {
  const url = new URL(window.location.href);
  const code = url.searchParams.get('sso_error');
  if (!code) return;
  const messages = {
    access_denied: 'Akun AXINDO ID belum memiliki grup akses Media Hub yang sesuai.',
    configuration: 'Konfigurasi AXINDO ID pada server belum lengkap.',
    provider_error: 'Login melalui AXINDO ID gagal. Silakan coba kembali atau hubungi administrator.'
  };
  url.searchParams.delete('sso_error');
  window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
  toast(messages[code] || messages.provider_error, true);
}

async function bootstrap() {
  const data = await api('/api/bootstrap');
  state.user = data.user;
  state.permissions = new Set(data.permissions || []);
  state.config = data.config;
  state.brands = data.brands || [];
  state.channels = data.channels || [];
  state.roleLabels = data.roleLabels || {};
  state.statusLabels = data.statusLabels || {};
  state.transitions = data.transitions || {};
  state.assistantDelegations = data.assistantDelegations || [];
  state.assignments = null;
  applyConfig(data.config);
  $('#user-name').textContent = state.user.name;
  $('#user-role').textContent = state.roleLabels[state.user.role] || state.user.role;
  $('#user-avatar').textContent = initials(state.user.name);
  $('#version-label').textContent = `Versi ${data.config.appVersion}`;
  updateNotificationCount(data.unreadNotifications);
  renderNavigation();
}

function showLogin() {
  $('#app-view').hidden = true;
  $('#login-view').hidden = false;
  closeNavigation();
  $('#mobile-navigation').innerHTML = '';
}

function showApp() {
  $('#login-view').hidden = true;
  $('#app-view').hidden = false;
}

function applyConfig(config = {}) {
  state.config = { ...state.config, ...config };
  document.title = state.config.appName || 'AXINDO Media Hub';
  document.documentElement.style.setProperty('--primary', state.config.primaryColor || '#2563eb');
  document.documentElement.style.setProperty('--secondary', state.config.secondaryColor || '#f97316');
  if (state.config.logoUrl) {
    $('#brand-mark').innerHTML = `<img src="${escapeHtml(state.config.logoUrl)}" alt="Logo">`;
  }
  const loginBrand = document.querySelector('[data-login-brand-mark]');
  if (loginBrand) {
    loginBrand.textContent = 'AM';
    if (state.config.logoUrl) {
      const logo = document.createElement('img');
      logo.src = state.config.logoUrl;
      logo.alt = 'Logo AXINDO';
      logo.addEventListener('error', () => { loginBrand.textContent = 'AM'; }, { once: true });
      loginBrand.replaceChildren(logo);
    }
  }
}

function renderNavigation() {
  const menu = (ROLE_MENUS[state.user.role] || ROLE_MENUS.VENDOR).filter(([, id]) => {
    if (state.user.role !== 'ASSISTANT_COORDINATOR') return true;
    if (id === 'requests') return hasAssistantDelegation('CREATE_REQUEST');
    if (id === 'review-queue') return hasAssistantDelegation('REVIEW_VENDOR');
    return true;
  });
  const groups = new Map();
  for (const item of menu) {
    if (!groups.has(item[0])) groups.set(item[0], []);
    groups.get(item[0]).push(item);
  }
  $('#navigation').innerHTML = [...groups.entries()].map(([group, items]) => `
    <section class="nav-group"><span class="nav-group-title">${escapeHtml(group)}</span>
      ${items.map(([, id, label, icon]) => `<button class="nav-btn ${state.currentPage === id ? 'active' : ''}" data-page="${id}">
        <span class="nav-icon">${icons[icon] || '•'}</span><span>${escapeHtml(label)}</span>
      </button>`).join('')}
    </section>`).join('');
  $('#navigation').querySelectorAll('[data-page]').forEach(button => button.addEventListener('click', () => openPage(button.dataset.page)));
  renderMobileNavigation(menu);
}

function renderMobileNavigation(menu) {
  const primaryByRole = {
    SUPER_ADMIN: 'contents', COORDINATOR: 'contents', VENDOR: 'contents', REVIEWER: 'review-queue',
    APPROVER: 'approval-queue', UPLOADER: 'ready', ASSISTANT_COORDINATOR: 'contents', MANAGEMENT: 'approval-queue'
  };
  const preferred = [primaryByRole[state.user.role], 'calendar', 'library'].filter(Boolean);
  const items = preferred.map(id => menu.find(item => item[1] === id)).filter(Boolean)
    .filter((item, index, all) => all.findIndex(candidate => candidate[1] === item[1]) === index);
  const shortLabels = {
    dashboard: 'Beranda', pipeline: 'Pipeline', 'my-tasks': 'Tugas', 'review-queue': 'Review',
    'approval-queue': 'Approval', contents: 'Konten', 'instant-videos': 'Konten', ready: 'Tayang', reports: 'Laporan', calendar: 'Kalender', library: 'Library'
  };
  const nav = $('#mobile-navigation');
  nav.innerHTML = `${items.map(([, id, label, icon]) => `
    <button class="mobile-nav-btn ${state.currentPage === id ? 'active' : ''}" data-mobile-page="${id}">
      <span>${icons[icon] || '•'}</span><small>${shortLabels[id] || label}</small>
    </button>`).join('')}
    <button class="mobile-nav-btn" data-mobile-menu="true"><span>☰</span><small>Menu</small></button>`;
  nav.querySelectorAll('[data-mobile-page]').forEach(button => button.addEventListener('click', () => openPage(button.dataset.mobilePage)));
  nav.querySelector('[data-mobile-menu]')?.addEventListener('click', () => document.body.classList.add('nav-open'));
}

function homePage() {
  return state.user?.role === 'UPLOADER' ? 'ready' : state.user?.role === 'MANAGEMENT' ? 'approval-queue' : 'contents';
}

async function openPage(pageId) {
  if (pageId === 'dashboard') pageId = homePage();
  state.currentPage = pageId;
  renderNavigation();
  closeNavigation();
  const [title, eyebrow] = PAGE_META[pageId] || [pageId, 'Media Hub'];
  $('#page-title').textContent = title;
  $('#page-eyebrow').textContent = eyebrow;
  setLoading(true);
  try {
    const renderer = {
      calendar: renderCalendar, pipeline: renderPipeline,
      contents: renderContents, 'instant-videos': renderContents,
      requests: () => renderContentList({ title: 'Permintaan dan Produksi', description: 'Kelola seluruh konten dari permintaan hingga tayang.', create: true }),
      'my-tasks': () => renderContentList({ title: 'Tugas & Usulan Saya', description: 'Usulan brief dan pekerjaan produksi Vendor.', statuses: activeStatuses(), create: true }),
      revisions: () => renderContentList({ title: 'Permintaan Revisi', description: 'Draft yang harus diperbaiki.', statuses: ['REVISION_REQUIRED'] }),
      'review-queue': () => renderContentList({ title: 'Review Hasil', description: 'Hasil produksi Vendor maupun Internal yang menunggu keputusan Koordinator.', statuses: ['DRAFT_SUBMITTED', 'IN_REVIEW'] }),
      'review-history': () => renderContentList({ title: 'Riwayat Review', description: 'Konten yang sudah melewati pemeriksaan.', statuses: ['APPROVAL_PENDING', 'APPROVED', 'SCHEDULED', 'PUBLISHED', 'REVISION_REQUIRED'] }),
      'approval-queue': () => renderContentList({ title: 'Approval Direksi', description: 'Konten yang sedang menunggu keputusan Direksi.', statuses: ['APPROVAL_PENDING'] }),
      'approval-history': () => renderContentList({ title: 'Riwayat Persetujuan', description: 'Keputusan approval sebelumnya.', statuses: ['APPROVED', 'SCHEDULED', 'PUBLISHED', 'REVISION_REQUIRED'] }),
      ready: () => renderContentList({ title: 'Tugas Upload', description: 'Buka tugas untuk mengonfirmasi tanggal dan jam tayang per channel.', statuses: ['APPROVED', 'SCHEDULED'] }),
      'publication-history': () => renderContentList({ title: 'Riwayat Publikasi', description: 'Konten yang sudah tayang.', statuses: ['PUBLISHED'] }),
      'content-history': () => renderContentList({ title: 'Riwayat Tugas', description: 'Tugas yang sudah selesai atau dibatalkan.', statuses: ['PUBLISHED', 'CANCELLED'] }),
      progress: () => renderContentList({ title: 'Ringkasan Progres', description: 'Status seluruh pekerjaan media.', trashActions: true }),
      trash: renderTrash,
      'raw-footage': renderRawFootage, library: renderLibrary, vendors: renderVendors, reports: renderReports,
      users: renderUsers, audit: renderAudit, settings: renderSettings,
      backups: renderBackups, profile: renderProfile
    }[pageId];
    if (!renderer) throw new Error('Halaman belum tersedia.');
    await renderer();
  } catch (error) {
    page.innerHTML = errorState(error.message);
    toast(error.message, true);
  } finally { setLoading(false); }
}

function activeStatuses() {
  return ['REQUESTED', 'BRIEFED', 'ASSIGNED', 'IN_PRODUCTION', 'DRAFT_SUBMITTED', 'IN_REVIEW', 'REVISION_REQUIRED', 'APPROVAL_PENDING', 'APPROVED', 'SCHEDULED'];
}

async function renderDashboard() {
  const data = await api('/api/dashboard');
  const metricCards = [
    ['Total Konten', data.metrics.total, 'pipeline', ''],
    ['Dalam Produksi', data.metrics.production, 'task', 'purple'],
    ['Review & Revisi', data.metrics.review, 'review', 'orange'],
    ['Menunggu Approval', data.metrics.approval, 'approval', 'orange'],
    ['Siap Tayang', data.metrics.ready, 'upload', 'green'],
    ['Terlambat', data.metrics.overdue, 'history', 'red']
  ];
  const maxPipeline = Math.max(1, ...data.pipeline.map(item => item.count));
  page.innerHTML = `
    <div class="page-head"><div><h2>Halo, ${escapeHtml(firstName(state.user.name))}</h2><p>${dashboardGreeting()}</p></div>
      ${has('content.simple_create') ? '<button id="dashboard-create" class="btn btn-primary">＋ Upload Konten</button>' : ''}</div>
    ${state.user.mustChangePassword && !isAxindoIdUser(state.user) ? '<div class="notice warn" style="margin-bottom:16px">Password akun ini masih merupakan password awal. Ubah melalui menu Profil & Password.</div>' : ''}
    ${state.user.role === 'VENDOR' && !state.user.vendorId ? '<div class="notice warn" style="margin-bottom:16px">Akun Vendor Anda belum dipasangkan dengan data vendor. Hubungi Super Admin agar tugas produksi dapat ditampilkan.</div>' : ''}
    <div class="grid-3">${metricCards.map(([label, value, icon, tone]) => `<article class="card metric ${tone}"><div class="metric-icon">${icons[icon]}</div><span>${label}</span><strong>${number(value)}</strong></article>`).join('')}</div>
    <div class="grid-2" style="margin-top:16px">
      <section class="card"><div class="card-head"><h3>Komposisi Pipeline</h3><button class="btn btn-ghost btn-small" data-go="pipeline">Buka Pipeline</button></div><div class="card-body bar-chart">
        ${data.pipeline.length ? data.pipeline.map(item => `<div class="bar-row"><span>${escapeHtml(item.label)}</span><div class="bar-track"><div class="bar-fill" style="width:${Math.max(3, item.count * 100 / maxPipeline)}%"></div></div><strong>${number(item.count)}</strong></div>`).join('') : emptyInline('Belum ada data')}
      </div></section>
      <section class="card"><div class="card-head"><h3>Deadline Terdekat</h3><button class="btn btn-ghost btn-small" data-go="calendar">Lihat Kalender</button></div><div class="card-body">
        ${data.upcoming.length ? `<div class="calendar-list">${data.upcoming.slice(0, 5).map(contentMiniRow).join('')}</div>` : emptyInline('Belum ada deadline aktif')}
      </div></section>
    </div>`;
  $('#dashboard-create')?.addEventListener('click', showSimpleContentForm);
  page.querySelectorAll('[data-go]').forEach(button => button.addEventListener('click', () => openPage(button.dataset.go)));
  bindContentOpeners(page);
}

function dashboardGreeting() {
  const messages = {
    SUPER_ADMIN: 'Pantau operasional konten, akses pengguna, aset, dan audit dari satu tempat.',
    COORDINATOR: 'Review konten internal maupun vendor, lalu tentukan apakah perlu persetujuan Direksi.',
    ASSISTANT_COORDINATOR: 'Upload konten internal, pantau review, dan selesaikan tugas publikasi Anda.',
    VENDOR: 'Upload hasil jadi, lihat catatan review, dan kirim revisi dari satu tempat.',
    UPLOADER: 'Publikasikan hanya konten yang telah disetujui dan simpan bukti tayang.',
    MANAGEMENT: 'Buka approval yang ditugaskan atau lihat progres dan dampak konten.'
  };
  return messages[state.user.role] || 'Selamat bekerja.';
}

async function renderContents() {
  const [contents, delegations] = await Promise.all([
    api('/api/contents?limit=250'),
    ['SUPER_ADMIN', 'COORDINATOR'].includes(state.user.role) ? api('/api/assistant-delegations') : Promise.resolve(null)
  ]);
  const mayUpload = has('content.simple_create');
  const mayCreateVendorTask = ['SUPER_ADMIN', 'COORDINATOR'].includes(state.user.role);
  page.innerHTML = `<div class="page-head"><div><h2>${state.user.role === 'VENDOR' ? 'Konten Saya' : 'Konten'}</h2><p>Upload hasil jadi, review Koordinator, revisi bila perlu, lalu otomatis tersimpan di Media Library.</p></div>
    <div class="page-actions">${mayCreateVendorTask ? '<button id="vendor-task-create" class="btn btn-ghost">＋ Buat Tugas</button>' : ''}${mayUpload ? '<button id="simple-content-create" class="btn btn-primary">＋ Upload Konten Jadi</button>' : ''}</div></div>
    ${state.user.role === 'COORDINATOR' ? assistantDelegationSection(delegations) : ''}
    ${state.user.role === 'SUPER_ADMIN' && delegations?.items?.length ? `<section class="card" style="margin-bottom:16px"><div class="card-head"><h3>Delegasi Asisten Aktif</h3></div><div class="card-body"><div class="file-grid">${delegations.items.filter(item => item.active).map(item => `<article class="file-card"><div class="file-icon">♙</div><div><strong>${escapeHtml(item.assistant_name)}</strong><small>${escapeHtml(item.coordinator_name)} · ${item.permissions.map(delegationPermissionLabel).join(', ')}</small></div></article>`).join('') || emptyInline('Belum ada delegasi aktif.')}</div></div></section>` : ''}
    <form id="simple-content-filter" class="card toolbar">
      <label class="field search-field"><span>Cari</span><input name="q" placeholder="Nomor, judul, atau brand"></label>
      <label class="field"><span>Brand</span><select name="brandId"><option value="">Semua brand</option>${brandOptions()}</select></label>
      <label class="field"><span>Channel</span><select name="channelId"><option value="">Semua channel</option>${optionsHtml(state.channels.map(channel => [channel.id, channel.name]))}</select></label>
      <label class="field"><span>Urutkan</span><select name="sort">${optionsHtml([['','Terbaru'],['brandAsc','Brand A–Z'],['brandDesc','Brand Z–A']])}</select></label>
      <label class="field"><span>Status</span><select name="status"><option value="">Semua status</option>${statusOptions()}</select></label>
      <button class="btn btn-ghost" type="submit">Terapkan</button>
    </form>
    <section class="card"><div class="card-head"><h3>Daftar Konten</h3><span id="simple-content-count" class="tag">${number(contents.items.length)} konten</span></div><div id="simple-content-results">${contentTable(contents.items, has('content.trash'))}</div></section>`;
  $('#simple-content-create')?.addEventListener('click', showSimpleContentForm);
  $('#vendor-task-create')?.addEventListener('click', showVendorTaskForm);
  $('#assistant-delegation-create')?.addEventListener('click', () => showAssistantDelegationForm(delegations));
  page.querySelectorAll('[data-edit-delegation]').forEach(button => button.addEventListener('click', () => {
    showAssistantDelegationForm(delegations, delegations.items.find(item => item.id === button.dataset.editDelegation));
  }));
  $('#simple-content-filter').addEventListener('submit', async event => {
    event.preventDefault(); setLoading(true);
    try {
      const form = new FormData(event.currentTarget);
      const query = new URLSearchParams({ limit: '250' });
      for (const key of ['q', 'brandId', 'channelId', 'status', 'sort']) if (form.get(key)) query.set(key, form.get(key));
      const result = await api(`/api/contents?${query}`);
      $('#simple-content-results').innerHTML = contentTable(result.items, has('content.trash'));
      $('#simple-content-count').textContent = `${number(result.items.length)} konten`;
      bindContentOpeners($('#simple-content-results'));
      if (has('content.trash')) bindTrashActions($('#simple-content-results'));
    } catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  });
  bindContentOpeners(page);
  if (has('content.trash')) bindTrashActions(page);
}

function assistantDelegationSection(data) {
  return `<section class="card" style="margin-bottom:16px"><div class="card-head"><div><h3>Delegasi Asisten</h3><p class="muted">Izin berlaku hanya untuk konten di bawah Koordinator Anda dan dapat dinonaktifkan kapan saja.</p></div><button id="assistant-delegation-create" class="btn btn-ghost btn-small">＋ Atur Asisten</button></div>
    <div class="card-body">${data.items.length ? `<div class="file-grid">${data.items.map(item => `<article class="file-card"><div class="file-icon">♙</div><div><span class="tag">${item.active ? 'Aktif' : 'Nonaktif'}</span><strong>${escapeHtml(item.assistant_name)}</strong><small>${item.permissions.map(delegationPermissionLabel).join(', ') || 'Tanpa izin'}${item.expires_at ? ` · hingga ${dateTime(item.expires_at)}` : ''}</small></div><button class="btn btn-ghost btn-small" data-edit-delegation="${attr(item.id)}">Atur</button></article>`).join('')}</div>` : emptyInline('Belum ada izin yang didelegasikan kepada Asisten Koordinator.')}</div></section>`;
}

function delegationPermissionLabel(code) {
  return ({ CREATE_REQUEST: 'Buat permintaan', REVIEW_VENDOR: 'Review Vendor' })[code] || code;
}

function showAssistantDelegationForm(data, existing = null) {
  const selected = new Set(existing?.permissions || []);
  openModal(existing ? 'Ubah Delegasi Asisten' : 'Atur Delegasi Asisten', `<form id="assistant-delegation-form"><div class="form-grid">
    <label class="field full"><span>Asisten Koordinator *</span><select name="assistantId" required ${existing ? 'disabled' : ''}><option value="">Pilih Asisten</option>${data.assistants.map(user => `<option value="${attr(user.id)}" ${user.id === existing?.assistant_id ? 'selected' : ''}>${escapeHtml(user.name)} (@${escapeHtml(user.username)})</option>`).join('')}</select></label>
    <div class="field full"><span>Izin yang diberikan *</span><div class="check-row">${data.permissionOptions.map(option => `<label class="check"><input type="checkbox" name="permissions" value="${attr(option.code)}" ${selected.has(option.code) ? 'checked' : ''}>${escapeHtml(option.label)}</label>`).join('')}</div></div>
    <label class="field"><span>Berlaku sampai (opsional)</span><input type="datetime-local" name="expiresAt" value="${attr(toLocalDateTime(existing?.expires_at))}"></label>
    <label class="check"><input type="checkbox" name="active" ${existing?.active === false ? '' : 'checked'}>Delegasi aktif</label>
    <div class="notice full">Asisten tidak dapat menyetujui konten yang diunggahnya sendiri. Semua perubahan izin dicatat pada Audit Log.</div>
  </div><div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">Simpan Delegasi</button></div></form>`, 'Akses terbatas per Koordinator');
  $('#assistant-delegation-form [data-close-modal]').addEventListener('click', closeModal);
  $('#assistant-delegation-form').addEventListener('submit', async event => {
    event.preventDefault(); setLoading(true);
    try {
      const form = new FormData(event.currentTarget);
      await api('/api/assistant-delegations', { method: 'POST', body: {
        assistantId: existing?.assistant_id || form.get('assistantId'), permissions: form.getAll('permissions'),
        expiresAt: form.get('expiresAt'), active: form.has('active')
      } });
      closeModal(); toast('Delegasi Asisten diperbarui.'); await renderContents();
    } catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  });
}

function finalFilePickerMarkup(label = 'File utama *') {
  const maxFiles = state.config.maxFinalUploadFiles || 20;
  const maxMb = state.config.maxFinalUploadMb || state.config.maxCollaborationUploadMb || 500;
  return `<section class="field full result-file-queue" data-final-file-queue>
    <span class="result-file-label">${escapeHtml(label)}</span>
    <small>Video, foto, desain, atau dokumen · maks. ${number(maxFiles)} file; total ${number(maxMb)} MB.</small>
    <input type="file" data-final-file-picker multiple hidden accept="image/*,video/*,audio/*,.pdf,.zip,.doc,.docx,.xls,.xlsx,.ppt,.pptx">
    <button type="button" class="btn btn-ghost result-file-add" data-final-file-add>＋ Tambah File</button>
    <div class="result-file-list" data-final-file-list></div>
    <small data-final-file-summary role="status" aria-live="polite"></small>
  </section>`;
}

// Keep native File objects across repeated picker selections, without replacing
// earlier files or relying on DataTransfer support in mobile browsers.
function appendFinalFiles(queue, incoming, maxFiles, maxBytes) {
  let total = queue.reduce((sum, file) => sum + file.size, 0);
  let duplicates = 0, rejected = 0;
  const keys = new Set(queue.map(file => JSON.stringify([file.name, file.size, file.lastModified, file.type])));
  for (const file of incoming) {
    const key = JSON.stringify([file.name, file.size, file.lastModified, file.type]);
    if (keys.has(key)) { duplicates++; continue; }
    if (queue.length >= maxFiles || total + file.size > maxBytes) { rejected++; continue; }
    queue.push(file); keys.add(key); total += file.size;
  }
  return { duplicates, rejected };
}

function bindFinalFilePicker(form) {
  const queue = [];
  const picker = form.querySelector('[data-final-file-picker]');
  const add = form.querySelector('[data-final-file-add]');
  const list = form.querySelector('[data-final-file-list]');
  const summary = form.querySelector('[data-final-file-summary]');
  const submit = form.querySelector('button[type="submit"]');
  const maxFiles = state.config.maxFinalUploadFiles || 20;
  const maxMb = state.config.maxFinalUploadMb || state.config.maxCollaborationUploadMb || 500;
  const maxBytes = maxMb * 1024 * 1024;
  const modal = $('#modal');
  let busy = false;
  const protectClose = event => {
    if (busy && (event.key === 'Escape' || event.target.closest?.('[data-close-modal]'))) {
      event.preventDefault(); event.stopImmediatePropagation();
    }
  };
  const warnUnload = event => { event.preventDefault(); event.returnValue = ''; };
  function render() {
    list.innerHTML = queue.map((file, index) => `<div class="result-file-row">
      <span class="file-icon" aria-hidden="true">${fileIcon(file.type)}</span>
      <div class="result-file-copy"><strong>${escapeHtml(file.name)}</strong><small>${fileSize(file.size)}</small></div>
      <button type="button" class="btn btn-ghost btn-small" data-remove-final-file="${index}" aria-label="Hapus ${attr(file.name)}" ${busy ? 'disabled' : ''}>Hapus</button></div>`).join('');
    summary.textContent = busy ? 'Mengunggah ' + queue.length + ' file… jangan tutup halaman.' : queue.length
      ? queue.length + ' file utama · ' + fileSize(queue.reduce((sum, file) => sum + file.size, 0)) + ' / ' + number(maxMb) + ' MB'
      : 'Belum ada file utama. Pilih minimal satu.';
    submit.disabled = busy || queue.length === 0;
    add.disabled = busy || queue.length >= maxFiles;
  }
  add.addEventListener('click', () => picker.click());
  picker.addEventListener('change', () => {
    if (busy) return;
    const { duplicates, rejected } = appendFinalFiles(queue, Array.from(picker.files || []), maxFiles, maxBytes);
    picker.value = '';
    render();
    if (rejected) toast(rejected + ' file tidak ditambahkan karena batas jumlah atau ukuran total.', true);
    else if (duplicates) toast('File yang sama sudah ada dalam daftar.');
  });
  list.addEventListener('click', event => {
    const button = event.target.closest('[data-remove-final-file]');
    if (!button || busy) return;
    queue.splice(Number(button.dataset.removeFinalFile), 1); render();
  });
  render();
  return {
    get busy() { return busy; },
    body() {
      if (!queue.length) { toast('Pilih minimal satu file utama.', true); return null; }
      const body = new FormData(form);
      for (const file of queue) body.append('file', file);
      return body;
    },
    setBusy(value) {
      busy = value;
      if (busy) {
        modal.addEventListener('click', protectClose, true);
        document.addEventListener('keydown', protectClose, true);
        window.addEventListener('beforeunload', warnUnload);
      } else {
        modal.removeEventListener('click', protectClose, true);
        document.removeEventListener('keydown', protectClose, true);
        window.removeEventListener('beforeunload', warnUnload);
      }
      if (form.isConnected) render();
    }
  };
}

async function showSimpleContentForm() {
  try {
    const assignments = await loadAssignments();
    const coordinators = assignments.users.filter(user => user.role === 'COORDINATOR');
    const uploaders = assignments.users.filter(user => ['UPLOADER', 'ASSISTANT_COORDINATOR'].includes(user.role));
    const sourceLabel = state.user.role === 'VENDOR' ? 'Produksi Vendor' : 'Produksi Internal';
    openModal('Upload Konten', `<form id="simple-content-form"><div class="notice success"><strong>Alur sederhana · ${sourceLabel}</strong><br>Upload hasil jadi langsung dikirim ke Koordinator. Setelah disetujui, file otomatis masuk Media Library.</div><div class="form-grid" style="margin-top:16px">
      <label class="field full"><span>Judul konten *</span><input name="title" maxlength="200" required placeholder="Contoh: Tips menjaga koneksi WiFi tetap stabil"></label>
      <label class="field"><span>Brand *</span><select name="brandId" required><option value="">Pilih brand</option>${brandOptions()}</select></label>
      <label class="field"><span>Jenis konten *</span><select name="contentType" required><option value="VIDEO">Video</option><option value="PHOTO">Foto</option><option value="DESIGN">Desain</option><option value="DOCUMENT">Dokumen</option></select></label>
      <label class="field full"><span>Koordinator reviewer *</span><select name="coordinatorId" required><option value="">Pilih Koordinator</option>${coordinators.map(user => `<option value="${attr(user.id)}" ${user.id === state.user.id ? 'selected' : ''} ${user.approval_pin_set ? '' : 'disabled'}>${escapeHtml(user.name)}${user.approval_pin_set ? '' : ' · PIN belum dibuat'}</option>`).join('')}</select><small>Link review otomatis dibuat. Koordinator mengesahkan keputusan dengan PIN pribadi.</small></label>
      <div class="field full"><span>Channel tujuan (opsional)</span><div class="check-row">${state.channels.map(channel => `<label class="check"><input type="checkbox" name="channelIds" value="${attr(channel.id)}">${escapeHtml(channel.name)}</label>`).join('')}</div></div>
      ${finalFilePickerMarkup()}
      <label class="field full"><span>Cover Media Sosial (opsional)</span><input type="file" name="coverFile" accept="image/jpeg,image/png,image/webp"><small>Untuk cover Instagram/TikTok · disarankan 1080 × 1920 (9:16) · maksimal 5 MB.</small></label>
      <label class="field full"><span>Keterangan singkat (opsional)</span><textarea name="description" maxlength="2000" placeholder="Keterangan yang membantu Koordinator memahami konten"></textarea></label>
      <label class="field full"><span>Caption (opsional)</span><textarea name="caption" maxlength="5000"></textarea></label>
      <label class="field"><span>Hashtag (opsional)</span><input name="hashtags" maxlength="1000"></label>
      <label class="field"><span>Note / Catatan (opsional)</span><input name="reviewNote" maxlength="1000"></label>
      <label class="field"><span>Rencana tayang (opsional)</span><input type="datetime-local" name="publishAt"></label>
      <label class="field"><span>Petugas upload (opsional)</span><select name="uploaderId"><option value="">Tentukan saat penjadwalan</option>${uploaders.map(user => `<option value="${attr(user.id)}">${escapeHtml(user.name)}</option>`).join('')}</select></label>
    </div><div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">Upload & Kirim Review</button></div></form>`, sourceLabel);
    const files = bindFinalFilePicker($('#simple-content-form'));
    $('#simple-content-form [data-close-modal]').addEventListener('click', closeModal);
    $('#simple-content-form').addEventListener('submit', async event => {
      event.preventDefault();
      if (files.busy) return;
      const form = files.body();
      if (!form) return;
      files.setBusy(true); setLoading(true);
      try {
        const result = await api('/api/simple-contents', { method: 'POST', body: form });
        closeModal(); toast('Konten berhasil dikirim untuk review Koordinator.'); await showContentDetail(result.item.id);
      } catch (error) { toast(error.message, true); }
      finally { files.setBusy(false); setLoading(false); }
    });
  } catch (error) { toast(error.message, true); }
}

async function showVendorTaskForm() {
  try {
    const assignments = await loadAssignments();
    const coordinators = assignments.users.filter(user => user.role === 'COORDINATOR');
    const coordinatorField = state.user.role === 'SUPER_ADMIN'
      ? `<label class="field"><span>Koordinator reviewer *</span><select name="coordinatorId" required><option value="">Pilih Koordinator</option>${coordinators.map(user => `<option value="${attr(user.id)}" ${user.approval_pin_set ? '' : 'disabled'}>${escapeHtml(user.name)}${user.approval_pin_set ? '' : ' · PIN belum dibuat'}</option>`).join('')}</select></label>`
      : '<div class="notice"><strong>Reviewer:</strong> Anda sendiri sebagai Koordinator.</div>';
    openModal('Buat Tugas', `<form id="vendor-task-form"><div class="notice success">Pilih pelaksana produksi. Hasil dikirim kembali ke Koordinator untuk direview.</div><div class="form-grid" style="margin-top:16px">
      <label class="field full"><span>Judul konten *</span><input name="title" maxlength="200" required placeholder="Contoh: Video promo paket internet Oktober"></label>
      <label class="field"><span>Brand *</span><select name="brandId" required><option value="">Pilih brand</option>${brandOptions()}</select></label>
      <label class="field"><span>Penugasan *</span><select name="assigneeType"><option value="VENDOR">Vendor</option><option value="ASSISTANT">Asisten Koordinator</option></select></label>
      <label class="field" data-assignee="VENDOR"><span>Vendor *</span><select name="vendorId" required><option value="">Pilih Vendor</option>${assignments.vendors.map(vendor => `<option value="${attr(vendor.id)}">${escapeHtml(vendor.name)}</option>`).join('')}</select></label>
      <label class="field" data-assignee="ASSISTANT" hidden><span>Asisten Koordinator *</span><select name="assistantId" disabled><option value="">Pilih Asisten</option>${assignments.users.filter(user => user.role === 'ASSISTANT_COORDINATOR').map(user => `<option value="${attr(user.id)}">${escapeHtml(user.name)}</option>`).join('')}</select></label>
      ${coordinatorField}
      <label class="field"><span>Deadline (opsional)</span><input type="date" name="dueDate"></label>
      <label class="field full"><span>Instruksi singkat *</span><textarea name="instruction" maxlength="2000" required placeholder="Jelaskan hasil akhir yang dibutuhkan, durasi/ukuran, serta pesan utama."></textarea></label>
      <label class="field full"><span>Link referensi (opsional)</span><textarea name="referenceUrls" placeholder="Satu link per baris"></textarea></label>
      <label class="field full"><span>File referensi (opsional)</span><input type="file" name="referenceFile" accept="image/*,video/*,audio/*,.pdf,.zip,.doc,.docx,.xls,.xlsx,.ppt,.pptx"><small>Contoh, brief, atau bahan pendukung · maksimal ${number(state.config.maxCollaborationUploadMb || 500)} MB.</small></label>
    </div><div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">Kirim Tugas</button></div></form>`, 'Penugasan produksi');
    const taskForm = $('#vendor-task-form');
    taskForm.elements.assigneeType.addEventListener('change', () => {
      for (const field of taskForm.querySelectorAll('[data-assignee]')) {
        field.hidden = field.dataset.assignee !== taskForm.elements.assigneeType.value;
        field.querySelector('select').disabled = field.hidden;
        field.querySelector('select').required = !field.hidden;
      }
    });
    $('#vendor-task-form [data-close-modal]').addEventListener('click', closeModal);
    $('#vendor-task-form').addEventListener('submit', async event => {
      event.preventDefault(); setLoading(true);
      try {
        const result = await api('/api/production-tasks', { method: 'POST', body: new FormData(event.currentTarget) });
        closeModal(); toast('Tugas produksi berhasil dikirim.'); await showContentDetail(result.item.id);
      } catch (error) { toast(error.message, true); }
      finally { setLoading(false); }
    });
  } catch (error) { toast(error.message, true); }
}

function showVendorTaskResultForm(item) {
  openModal('Upload Hasil Final', `<form id="vendor-task-result-form"><div class="notice success"><strong>${escapeHtml(item.title)}</strong><br>Upload hasil jadi. File akan langsung dikirim ke Koordinator untuk direview melalui link dan PIN.</div><div class="form-grid" style="margin-top:16px">
    <label class="field"><span>Jenis konten *</span><select name="contentType" required><option value="VIDEO">Video</option><option value="PHOTO">Foto</option><option value="DESIGN">Desain</option><option value="DOCUMENT">Dokumen</option></select></label>
    ${finalFilePickerMarkup()}
    <label class="field"><span>Cover Media Sosial (opsional)</span><input type="file" name="coverFile" accept="image/jpeg,image/png,image/webp"><small>JPG, PNG, atau WebP · 1080 × 1920 disarankan · maks. 5 MB.</small></label>
    <label class="field full"><span>Caption (opsional)</span><textarea name="caption" maxlength="5000"></textarea></label>
    <label class="field"><span>Hashtag (opsional)</span><input name="hashtags" maxlength="1000"></label>
    <label class="field"><span>Note / Catatan (opsional)</span><input name="reviewNote" maxlength="1000"></label>
    <label class="field"><span>Rencana tayang (opsional)</span><input type="datetime-local" name="publishAt"></label>
    <label class="field full"><span>Catatan hasil (opsional)</span><textarea name="changeNote" maxlength="1000" placeholder="Keterangan singkat untuk Koordinator"></textarea></label>
  </div><div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">Upload & Kirim Review</button></div></form>`, item.content_no);
  const files = bindFinalFilePicker($('#vendor-task-result-form'));
  $('#vendor-task-result-form [data-close-modal]').addEventListener('click', closeModal);
  $('#vendor-task-result-form').addEventListener('submit', async event => {
    event.preventDefault();
    if (files.busy) return;
    const body = files.body();
    if (!body) return;
    files.setBusy(true); setLoading(true);
    try {
      await api(`/api/production-tasks/${item.id}/result`, { method: 'POST', body });
      toast('Hasil final dikirim ke Koordinator.'); await showContentDetail(item.id);
    } catch (error) { toast(error.message, true); }
    finally { files.setBusy(false); setLoading(false); }
  });
}

function showSimpleRevisionForm(item) {
  openModal('Kirim Revisi Konten', `<form id="simple-revision-form"><div class="notice warn">Versi lama tetap tersimpan. Tambahkan semua file utama yang perlu menjadi versi final baru; cover sebelumnya tetap ada jika tidak diganti.</div>
    ${finalFilePickerMarkup('File utama revisi *')}
    <label class="field" style="margin-top:14px"><span>Cover Media Sosial (opsional)</span><input type="file" name="coverFile" accept="image/jpeg,image/png,image/webp"><small>Kosongkan untuk mempertahankan cover sebelumnya.</small></label>
    <label class="field" style="margin-top:14px"><span>Caption (opsional)</span><textarea name="caption" maxlength="5000">${escapeHtml(item.caption || '')}</textarea></label>
    <div class="form-grid" style="margin-top:14px"><label class="field"><span>Hashtag (opsional)</span><input name="hashtags" maxlength="1000" value="${attr(item.hashtags || '')}"></label><label class="field"><span>Note / Catatan (opsional)</span><input name="reviewNote" maxlength="1000" value="${attr(item.review_note || '')}"></label></div>
    <label class="field" style="margin-top:14px"><span>Catatan perubahan *</span><textarea name="changeNote" maxlength="1000" required></textarea></label>
    <div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">Kirim Revisi</button></div></form>`, item.content_no);
  const files = bindFinalFilePicker($('#simple-revision-form'));
  $('#simple-revision-form [data-close-modal]').addEventListener('click', closeModal);
  $('#simple-revision-form').addEventListener('submit', async event => {
    event.preventDefault();
    if (files.busy) return;
    const body = files.body();
    if (!body) return;
    files.setBusy(true); setLoading(true);
    try {
      await api(`/api/simple-contents/${item.id}/revision`, { method: 'POST', body });
      toast('Revisi konten dikirim ke Koordinator.'); await showContentDetail(item.id);
    } catch (error) { toast(error.message, true); }
    finally { files.setBusy(false); setLoading(false); }
  });
}

async function showSimpleTaskEditForm(item) {
  try {
    const assignments = await loadAssignments();
    const preResult = item.status === 'IN_PRODUCTION';
    const uploaders = assignments.users.filter(user => ['UPLOADER', 'ASSISTANT_COORDINATOR'].includes(user.role));
    const vendors = assignments.vendors || [];
    openModal('Edit Tugas', `<form id="simple-task-edit-form"><div class="notice ${preResult ? '' : 'warn'}">${preResult
      ? 'Hasil belum dikirim. Data tugas dan pengaturan operasional masih dapat diubah.'
      : 'Hasil sudah dikirim. Hanya deadline, channel, rencana tayang, dan petugas upload yang dapat diubah. Materi final diubah melalui revisi.'}</div>
      <div class="form-grid" style="margin-top:16px">
        ${preResult ? `<label class="field full"><span>Judul *</span><input name="title" maxlength="200" required value="${attr(item.title)}"></label>
        <label class="field"><span>Brand *</span><select name="brandId" required>${brandOptions(item.brand_id)}</select></label>
        ${item.production_mode === 'VENDOR' ? `<label class="field"><span>Vendor *</span><select name="vendorId" required>${vendors.map(vendor => `<option value="${attr(vendor.id)}" ${vendor.id === item.vendor_id ? 'selected' : ''}>${escapeHtml(vendor.name)}</option>`).join('')}</select></label>` : ''}
        <label class="field full"><span>Instruksi singkat *</span><textarea name="instruction" maxlength="2000" required>${escapeHtml(item.brief || item.description || '')}</textarea></label>
        <label class="field full"><span>Link referensi</span><textarea name="referenceUrls" placeholder="Satu link per baris">${escapeHtml((item.referenceUrls || []).join('\n'))}</textarea></label>` : ''}
        <label class="field"><span>Deadline</span><input type="date" name="dueDate" value="${attr(item.due_date || '')}"></label>
        <label class="field"><span>Rencana tayang</span><input type="datetime-local" name="publishAt" value="${attr(toLocalDateTime(item.publish_at))}"></label>
        <div class="field full"><span>Channel tujuan</span><div class="check-row">${state.channels.map(channel => `<label class="check"><input type="checkbox" name="channelIds" value="${attr(channel.id)}" ${(item.channelIds || []).includes(channel.id) ? 'checked' : ''}>${escapeHtml(channel.name)}</label>`).join('')}</div></div>
        <label class="field full"><span>Petugas upload</span><select name="uploaderId"><option value="">Belum ditentukan</option>${uploaders.map(user => `<option value="${attr(user.id)}" ${user.id === item.uploader_id ? 'selected' : ''}>${escapeHtml(user.name)}</option>`).join('')}</select></label>
        <label class="field full"><span>Catatan perubahan (opsional)</span><input name="changeNote" maxlength="1000" placeholder="Contoh: deadline dimundurkan atas permintaan Vendor"></label>
      </div><div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">Simpan Perubahan</button></div></form>`, item.content_no);
    $('#simple-task-edit-form [data-close-modal]').addEventListener('click', closeModal);
    $('#simple-task-edit-form').addEventListener('submit', async event => {
      event.preventDefault(); setLoading(true);
      try {
        const form = new FormData(event.currentTarget);
        const body = {
          dueDate: form.get('dueDate'), publishAt: form.get('publishAt'), uploaderId: form.get('uploaderId'),
          channelIds: form.getAll('channelIds'), changeNote: form.get('changeNote')
        };
        if (preResult) {
          Object.assign(body, { title: form.get('title'), brandId: form.get('brandId'), instruction: form.get('instruction'), referenceUrls: form.get('referenceUrls') });
          if (item.production_mode === 'VENDOR') body.vendorId = form.get('vendorId');
        }
        await api(`/api/simple-contents/${item.id}`, { method: 'PATCH', body });
        toast('Tugas berhasil diperbarui.'); await showContentDetail(item.id);
      } catch (error) { toast(error.message, true); }
      finally { setLoading(false); }
    });
  } catch (error) { toast(error.message, true); }
}

async function renderPipeline() {
  const data = await api('/api/contents?limit=250');
  const columns = [
    ['Brief & Diskusi', ['REQUESTED', 'BRIEFED', 'ASSIGNED']],
    ['Produksi', ['IN_PRODUCTION']],
    ['Review', ['DRAFT_SUBMITTED', 'IN_REVIEW', 'REVISION_REQUIRED']],
    ['Persetujuan', ['APPROVAL_PENDING', 'APPROVED']],
    ['Publikasi', ['SCHEDULED', 'PUBLISHED']]
  ];
  page.innerHTML = `<div class="page-head"><div><h2>Pipeline Konten</h2><p>Status pekerjaan tersusun sesuai alur pada konsep Media Hub.</p></div>${has('content.create') ? '<button id="pipeline-create" class="btn btn-primary">＋ Buat Permintaan</button>' : ''}</div>
    <div class="pipeline">${columns.map(([title, statuses]) => {
      const items = data.items.filter(item => statuses.includes(item.status));
      return `<section class="pipeline-column"><div class="pipeline-head"><strong>${title}</strong><span>${items.length}</span></div>
        ${items.map(pipelineCard).join('') || emptyInline('Kosong')}</section>`;
    }).join('')}</div>`;
  $('#pipeline-create')?.addEventListener('click', () => showContentForm());
  bindContentOpeners(page);
}

async function renderContentList(options = {}) {
  const params = new URLSearchParams({ limit: '250' });
  if (options.statuses?.length) params.set('status', options.statuses.join(','));
  const data = await api(`/api/contents?${params}`);
  page.innerHTML = `
    <div class="page-head"><div><h2>${escapeHtml(options.title || 'Konten')}</h2><p>${escapeHtml(options.description || '')}</p></div>
      ${options.create && (has('content.create') || hasAssistantDelegation('CREATE_REQUEST')) ? `<button id="content-create" class="btn btn-primary">＋ ${state.user.role === 'VENDOR' ? 'Buat Usulan Konten' : 'Buat Permintaan'}</button>` : ''}</div>
    <form id="content-filter" class="card toolbar">
      <label class="field search-field"><span>Cari</span><input name="q" placeholder="Nomor, judul, atau kampanye"></label>
      <label class="field"><span>Brand</span><select name="brandId"><option value="">Semua brand</option>${brandOptions()}</select></label>
      <label class="field"><span>Status</span><select name="status"><option value="">Semua status</option>${statusOptions(options.statuses)}</select></label>
      <button class="btn btn-ghost" type="submit">Terapkan</button>
    </form>
    <section id="content-results" class="card">${contentTable(data.items, options.trashActions)}</section>`;
  $('#content-create')?.addEventListener('click', () => showContentForm());
  $('#content-filter').addEventListener('submit', async event => {
    event.preventDefault(); setLoading(true);
    try {
      const form = new FormData(event.currentTarget);
      const query = new URLSearchParams({ limit: '250' });
      if (form.get('q')) query.set('q', form.get('q'));
      if (form.get('brandId')) query.set('brandId', form.get('brandId'));
      if (form.get('status')) query.set('status', form.get('status'));
      else if (options.statuses?.length) query.set('status', options.statuses.join(','));
      const result = await api(`/api/contents?${query}`);
      $('#content-results').innerHTML = contentTable(result.items, options.trashActions);
      bindContentOpeners($('#content-results'));
      if (options.trashActions) bindTrashActions($('#content-results'));
    } catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  });
  bindContentOpeners(page);
  if (options.trashActions) bindTrashActions(page);
}

function bindTrashActions(root) {
  root.querySelectorAll('[data-trash-content]').forEach(button => button.addEventListener('click', event => {
    event.stopPropagation();
    showTrashContentForm(button.dataset.trashContent, button.dataset.contentNo, button.dataset.contentTitle);
  }));
}

function showTrashContentForm(id, contentNo, title) {
  openModal('Hapus dari Ringkasan Progres', `<form id="trash-content-form"><div class="notice warn"><strong>${escapeHtml(contentNo)} · ${escapeHtml(title)}</strong><br>Data akan dipindahkan ke Sampah dan tidak tampil pada daftar aktif, kalender, maupun laporan. Data masih dapat dipulihkan.</div><label class="field" style="margin-top:16px"><span>Alasan penghapusan *</span><textarea name="reason" maxlength="1000" required placeholder="Jelaskan alasan data dihapus"></textarea></label><div class="form-actions"><button class="btn btn-ghost" type="button" data-close-modal>Batal</button><button class="btn btn-danger" type="submit">Hapus ke Sampah</button></div></form>`, contentNo);
  $('#trash-content-form [data-close-modal]').addEventListener('click', closeModal);
  $('#trash-content-form').addEventListener('submit', async event => {
    event.preventDefault(); setLoading(true);
    try {
      const reason = new FormData(event.currentTarget).get('reason');
      await api(`/api/contents/${encodeURIComponent(id)}/trash`, { method: 'POST', body: { reason } });
      closeModal(); toast('Data dipindahkan ke Sampah.'); await openPage(state.currentPage);
    } catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  });
}

async function renderTrash() {
  const data = await api('/api/contents/trash');
  page.innerHTML = `<div class="page-head"><div><h2>Sampah Konten</h2><p>Data dapat dipulihkan. Penghapusan permanen hanya tersedia untuk Super Admin setelah ${number(data.retentionDays)} hari.</p></div></div><section class="card">${trashTable(data.items)}</section>`;
  page.querySelectorAll('[data-restore-content]').forEach(button => button.addEventListener('click', async () => {
    if (!confirm(`Pulihkan ${button.dataset.contentNo} ke daftar aktif?`)) return;
    setLoading(true);
    try { await api(`/api/contents/${encodeURIComponent(button.dataset.restoreContent)}/restore`, { method: 'POST' }); toast('Data berhasil dipulihkan.'); await renderTrash(); }
    catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  }));
  page.querySelectorAll('[data-purge-content]').forEach(button => button.addEventListener('click', async () => {
    if (!confirm(`Hapus permanen ${button.dataset.contentNo}? Data dan seluruh lampiran tidak dapat dipulihkan.`)) return;
    setLoading(true);
    try { await api(`/api/contents/${encodeURIComponent(button.dataset.purgeContent)}/permanent`, { method: 'DELETE' }); toast('Data dihapus permanen.'); await renderTrash(); }
    catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  }));
}

function trashTable(items) {
  if (!items.length) return emptyState('Sampah kosong', 'Belum ada data konten yang dihapus.');
  return `<div class="table-wrap"><table><thead><tr><th>Konten</th><th>Status terakhir</th><th>Dihapus oleh</th><th>Alasan</th><th>Waktu</th><th></th></tr></thead><tbody>${items.map(item => `<tr><td><span class="cell-title">${escapeHtml(item.title)}</span><span class="cell-meta">${escapeHtml(item.content_no)}</span></td><td>${statusHtml(item.status, item.statusLabel)}</td><td>${escapeHtml(item.deleted_by_name || '-')}</td><td><span class="cell-meta">${escapeHtml(item.delete_reason || '-')}</span></td><td>${dateTime(item.deleted_at)}</td><td><div class="actions"><button class="btn btn-success btn-small" type="button" data-restore-content="${attr(item.id)}" data-content-no="${attr(item.content_no)}">Pulihkan</button>${state.user.role === 'SUPER_ADMIN' ? item.canPurge ? `<button class="btn btn-danger btn-small" type="button" data-purge-content="${attr(item.id)}" data-content-no="${attr(item.content_no)}">Hapus Permanen</button>` : '<span class="tag">Tunggu 30 hari</span>' : ''}</div></td></tr>`).join('')}</tbody></table></div>`;
}

async function renderCalendar() {
  const today = new Date();
  let cursor = new Date(today.getFullYear(), today.getMonth(), 1);
  let selectedDate = dateInput(today);
  page.innerHTML = `<div class="page-head"><div><h2>Kalender Konten</h2><p>Jadwal publikasi dan deadline dalam tampilan kalender bulanan.</p></div></div>
    <section id="content-calendar"></section>`;

  async function loadMonth() {
    setLoading(true);
    try {
      const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
      const startOffset = (first.getDay() + 6) % 7;
      const gridStart = new Date(first.getFullYear(), first.getMonth(), 1 - startOffset);
      const gridEnd = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + 41);
      if (!selectedDate.startsWith(`${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}`)) selectedDate = dateInput(first);
      const data = await api(`/api/calendar?from=${dateInput(gridStart)}&to=${dateInput(gridEnd)}`);
      const root = $('#content-calendar');
      root.innerHTML = contentCalendar(data.items, cursor, selectedDate, today, data.palette);
      bindCalendarMonthInteractions(root, data.items, data.palette);
    } catch (error) { page.innerHTML = errorState(error.message); }
    finally { setLoading(false); }
  }

  function bindCalendarMonthInteractions(root, items, palette) {
    bindContentOpeners(root);
    root.querySelectorAll('[data-calendar-nav]').forEach(button => button.addEventListener('click', async () => {
      const action = button.dataset.calendarNav;
      cursor = action === 'today' ? new Date(today.getFullYear(), today.getMonth(), 1) : new Date(cursor.getFullYear(), cursor.getMonth() + Number(action), 1);
      selectedDate = action === 'today' ? dateInput(today) : dateInput(cursor);
      await loadMonth();
    }));
    root.querySelectorAll('[data-calendar-date]').forEach(cell => cell.addEventListener('click', event => {
      if (event.target.closest('[data-content-id]')) return;
      selectedDate = cell.dataset.calendarDate;
      root.innerHTML = contentCalendar(items, cursor, selectedDate, today, palette);
      bindCalendarMonthInteractions(root, items, palette);
    }));
  }

  await loadMonth();
}

async function loadAssignments() {
  if (!state.assignments) state.assignments = await api('/api/meta/assignments');
  return state.assignments;
}

async function showVendorProposalForm(existing = null) {
  try {
    if (existing && (existing.proposal_origin !== 'VENDOR' || existing.created_by !== state.user.id ||
      existing.status !== 'REQUESTED' || !['DRAFT', 'REVISION'].includes(existing.brief_review_status))) {
      throw new Error('Usulan ini sedang direview atau sudah diputuskan.');
    }
    const assignments = await loadAssignments();
    const selectedChannels = new Set(existing?.channelIds || []);
    openModal(existing ? 'Edit Usulan Konten' : 'Buat Usulan Konten', `
      <form id="vendor-proposal-form">
        <div class="notice">Tuliskan seluruh ide dan rencana produksi. Koordinator akan menyetujui, meminta revisi, atau menolak brief sebelum produksi dimulai.</div>
        <section class="form-section"><h3>Identitas Konten</h3><div class="form-grid">
          <label class="field full"><span>Judul *</span><input name="title" maxlength="200" required value="${attr(existing?.title)}" placeholder="Judul ide konten"></label>
          <label class="field"><span>Brand *</span><select name="brandId" required><option value="">Pilih brand</option>${brandOptions(existing?.brand_id)}</select></label>
          <label class="field"><span>Kampanye</span><input name="campaign" maxlength="150" value="${attr(existing?.campaign)}"></label>
          <label class="field"><span>Kategori</span><select name="category">${optionsHtml([
            ['EDUCATION','Edukasi'],['PROMOTION','Promosi'],['INFORMATION','Informasi'],['ENGAGEMENT','Engagement'],['CORPORATE','Korporat'],['EVENT','Event']
          ], existing?.category || 'EDUCATION')}</select></label>
          <label class="field"><span>Format</span><select name="contentType">${optionsHtml([
            ['SOCIAL_POST','Social Post'],['CAROUSEL','Carousel'],['REELS','Reels / Short Video'],['STORY','Story'],['LONG_VIDEO','Video Panjang'],['BANNER','Banner'],['ARTICLE','Artikel'],['WHATSAPP','WhatsApp Broadcast']
          ], existing?.content_type || 'SOCIAL_POST')}</select></label>
          <div class="field full"><span>Channel *</span><div class="check-row">${state.channels.map(channel => `<label class="check"><input type="checkbox" name="channelIds" value="${attr(channel.id)}" ${selectedChannels.has(channel.id) ? 'checked' : ''}>${escapeHtml(channel.name)}</label>`).join('')}</div></div>
        </div></section>
        <section class="form-section"><h3>Ide & Brief Produksi</h3><div class="form-grid">
          <label class="field"><span>Tujuan</span><textarea name="objective" maxlength="1000">${escapeHtml(existing?.objective || '')}</textarea></label>
          <label class="field"><span>Target Audiens</span><textarea name="audience" maxlength="1000">${escapeHtml(existing?.audience || '')}</textarea></label>
          <label class="field full"><span>Brief Produksi *</span><textarea name="brief" maxlength="5000" required placeholder="Konsep, pesan utama, storyline atau draft script...">${escapeHtml(existing?.brief || '')}</textarea></label>
          <label class="field full"><span>Deskripsi</span><textarea name="description" maxlength="2000">${escapeHtml(existing?.description || '')}</textarea></label>
          <label class="field full"><span>Draft Caption</span><textarea name="caption" maxlength="5000">${escapeHtml(existing?.caption || '')}</textarea></label>
          <label class="field"><span>Hashtag</span><input name="hashtags" maxlength="1000" value="${attr(existing?.hashtags)}"></label>
          <label class="field"><span>Call to Action</span><input name="callToAction" maxlength="1000" value="${attr(existing?.call_to_action)}"></label>
        </div></section>
        <section class="form-section"><h3>Referensi</h3><div class="form-grid">
          <label class="field full"><span>Link sosial media / web</span><textarea name="referenceUrls" maxlength="10000" placeholder="Satu link per baris">${escapeHtml((existing?.referenceUrls || []).join('\n'))}</textarea></label>
          <label class="field full"><span>Upload gambar, video, atau PDF</span><input type="file" name="referenceFiles" multiple accept="image/*,video/*,.pdf"><small>Lampiran masuk ke versi brief Vendor.</small></label>
        </div><div id="upload-progress" class="upload-progress" hidden><div><span></span></div><p>Menyiapkan upload referensi…</p></div></section>
        <section class="form-section"><h3>Rencana & Koordinator</h3><div class="form-grid">
          <label class="field"><span>Deadline Produksi</span><input type="date" name="dueDate" value="${attr(existing?.due_date)}"></label>
          <label class="field"><span>Rencana Tayang</span><input type="datetime-local" name="publishAt" value="${attr(toLocalDateTime(existing?.publish_at))}"></label>
          ${assignmentSelect('coordinatorId', 'Koordinator Reviewer', 'COORDINATOR', existing?.coordinator_id, assignments.users, true)}
        </div></section>
        <div class="form-actions"><button class="btn btn-ghost" type="button" data-close-modal>Batal</button><button class="btn btn-primary" type="submit">Simpan Draft</button></div>
      </form>`, existing?.content_no || 'Ide konten dari Vendor');
    const formNode = $('#vendor-proposal-form');
    formNode.querySelector('[data-close-modal]').addEventListener('click', closeModal);
    formNode.addEventListener('submit', async event => {
      event.preventDefault();
      setLoading(true);
      try {
        const form = new FormData(event.currentTarget);
        const body = {};
        for (const [key, value] of form.entries()) if (!['channelIds', 'referenceFiles'].includes(key)) body[key] = value;
        body.channelIds = form.getAll('channelIds');
        if (!body.channelIds.length) throw new Error('Pilih minimal satu channel.');
        if (!existing) body.productionMode = 'VENDOR';
        const result = await api(existing ? `/api/contents/${existing.id}/vendor-brief` : '/api/contents',
          { method: existing ? 'PATCH' : 'POST', body });
        const contentId = existing?.id || result.item.id;
        const files = form.getAll('referenceFiles').filter(file => file instanceof File && file.size);
        let uploadError = null;
        for (const file of files) {
          try { await uploadCollaborativeFile(contentId, 'BRIEF', file, 'Lampiran usulan brief Vendor'); }
          catch (error) { uploadError = error; break; }
        }
        closeModal();
        toast(uploadError ? `Draft tersimpan, tetapi upload gagal: ${uploadError.message}` : 'Draft usulan tersimpan. Kirim brief dari halaman detail setelah siap.', Boolean(uploadError));
        await showContentDetail(contentId);
      } catch (error) { toast(error.message, true); }
      finally { setLoading(false); }
    });
  } catch (error) { toast(error.message, true); }
}

async function showContentForm(existing = null) {
  if (state.user.role === 'VENDOR') return showVendorProposalForm(existing);
  try {
    const assignments = await loadAssignments();
    const selectedChannels = new Set(existing?.channelIds || []);
    const vendorBriefCollaboration = Boolean((existing?.vendorEditPermissions || []).length);
    const productionMode = existing?.production_mode || 'VENDOR';
    const productionModeLocked = existing && !['REQUESTED', 'BRIEFED'].includes(existing.status);
    openModal(existing ? 'Edit Konten' : 'Buat Permintaan Konten', `
      <form id="content-form">
        <section class="form-section"><h3>Identitas Konten</h3><div class="form-grid">
          <label class="field full"><span>Judul *</span><input name="title" maxlength="200" required value="${attr(existing?.title)}" placeholder="Contoh: Promo Internet Keluarga September"></label>
          <label class="field"><span>Brand *</span><select name="brandId" required><option value="">Pilih brand</option>${brandOptions(existing?.brand_id)}</select></label>
          <label class="field"><span>Kampanye</span><input name="campaign" maxlength="150" value="${attr(existing?.campaign)}" placeholder="Nama kampanye"></label>
          <label class="field"><span>Kategori</span><select name="category">${optionsHtml([
            ['EDUCATION','Edukasi'],['PROMOTION','Promosi'],['INFORMATION','Informasi'],['ENGAGEMENT','Engagement'],['CORPORATE','Korporat'],['EVENT','Event']
          ], existing?.category || 'EDUCATION')}</select></label>
          <label class="field"><span>Format</span><select name="contentType">${optionsHtml([
            ['SOCIAL_POST','Social Post'],['CAROUSEL','Carousel'],['REELS','Reels / Short Video'],['STORY','Story'],['LONG_VIDEO','Video Panjang'],['BANNER','Banner'],['ARTICLE','Artikel'],['WHATSAPP','WhatsApp Broadcast']
          ], existing?.content_type || 'SOCIAL_POST')}</select></label>
          <label class="field"><span>Prioritas</span><select name="priority">${optionsHtml([['LOW','Rendah'],['NORMAL','Normal'],['HIGH','Tinggi'],['URGENT','Mendesak']], existing?.priority || 'NORMAL')}</select></label>
          <label class="field"><span>Tingkat Persetujuan</span><select name="approvalLevel">${optionsHtml([['REGULAR','Rutin'],['SENSITIVE','Sensitif — harga, klaim, pernyataan']], existing?.approval_level || 'REGULAR')}</select></label>
          <div class="field full"><span>Channel *</span><div class="check-row">${state.channels.map(channel => `<label class="check"><input type="checkbox" name="channelIds" value="${attr(channel.id)}" ${selectedChannels.has(channel.id) ? 'checked' : ''}>${escapeHtml(channel.name)}</label>`).join('')}</div></div>
        </div></section>
        <section class="form-section"><h3>Tujuan & Brief</h3><div class="form-grid">
          <label class="field"><span>Tujuan</span><textarea name="objective" maxlength="1000" placeholder="Apa yang ingin dicapai?">${escapeHtml(existing?.objective || '')}</textarea></label>
          <label class="field"><span>Target Audiens</span><textarea name="audience" maxlength="1000" placeholder="Siapa audiens utama?">${escapeHtml(existing?.audience || '')}</textarea></label>
          <label class="field full"><span>Brief Produksi</span><textarea name="brief" maxlength="5000" placeholder="Pesan utama, struktur materi, referensi, batasan...">${escapeHtml(existing?.brief || '')}</textarea></label>
          <label class="field full"><span>Deskripsi</span><textarea name="description" maxlength="2000">${escapeHtml(existing?.description || '')}</textarea></label>
          <label class="field full"><span>Draft Caption</span><textarea name="caption" maxlength="5000">${escapeHtml(existing?.caption || '')}</textarea></label>
          <label class="field"><span>Hashtag</span><input name="hashtags" maxlength="1000" value="${attr(existing?.hashtags)}"></label>
          <label class="field"><span>Call to Action</span><input name="callToAction" maxlength="1000" value="${attr(existing?.call_to_action)}"></label>
        </div></section>
        <section class="form-section"><h3>Referensi Konten</h3><div class="form-grid">
          <label class="field full"><span>Link sosial media / web</span><textarea name="referenceUrls" maxlength="10000" placeholder="Satu link per baris, contoh:\nhttps://www.instagram.com/...\nhttps://contoh.com/artikel">${escapeHtml((existing?.referenceUrls || []).join('\n'))}</textarea><small>Maksimal 10 link HTTP/HTTPS.</small></label>
          <label class="field full"><span>Upload gambar, video, atau PDF</span><input type="file" name="referenceFiles" multiple accept="image/*,video/*,.pdf"><small>File disimpan sebagai lampiran Brief dan dapat dilihat pihak produksi yang ditugaskan.</small></label>
        </div><div id="upload-progress" class="upload-progress" hidden><div><span></span></div><p>Menyiapkan upload referensi…</p></div></section>
        <section id="vendor-access-section" class="form-section" ${productionMode === 'INTERNAL' ? 'hidden' : ''}><h3>Kolaborasi Brief Vendor</h3>
          <label class="check"><input type="checkbox" name="vendorBriefCollaboration" ${vendorBriefCollaboration ? 'checked' : ''}><span><strong>Izinkan Vendor membantu menyusun brief</strong><br><small>Vendor dapat memberi usulan langsung di bawah Brief, Deskripsi, Caption, Hashtag, CTA, serta menambah lampiran. Materi Koordinator tidak dapat dihapus.</small></span></label>
        </section>
        <section class="form-section"><h3>Deadline & Penanggung Jawab</h3><div class="form-grid">
          <label class="field full"><span>Metode Produksi</span><select name="productionMode" ${productionModeLocked ? 'disabled' : ''}>${optionsHtml([['VENDOR','Produksi Vendor'],['INTERNAL','Produksi Internal oleh Koordinator']], productionMode)}</select><small>${productionModeLocked ? 'Metode dikunci karena produksi sudah dimulai.' : 'Produksi internal melewati penugasan Vendor.'}</small></label>
          <label class="field"><span>Deadline Produksi</span><input type="date" name="dueDate" value="${attr(existing?.due_date)}"></label>
          <label class="field"><span>Rencana Tayang</span><input type="datetime-local" name="publishAt" value="${attr(toLocalDateTime(existing?.publish_at))}"></label>
          <label class="field"><span>Anggaran Konten (Rp)</span><input type="number" min="0" step="1000" name="budget" value="${attr(existing?.budget || 0)}"></label>
          <label id="vendor-assignment-field" class="field" ${productionMode === 'INTERNAL' ? 'hidden' : ''}><span>Vendor</span><select name="vendorId"><option value="">Belum ditentukan</option>${assignments.vendors.map(v => `<option value="${attr(v.id)}" ${v.id === existing?.vendor_id ? 'selected' : ''}>${escapeHtml(v.name)}</option>`).join('')}</select></label>
          ${assignmentSelect('coordinatorId', 'Koordinator', 'COORDINATOR', existing?.coordinator_id, assignments.users)}
          <label class="field full"><span>Catatan Internal</span><textarea name="internalNotes" maxlength="2000">${escapeHtml(existing?.internal_notes || '')}</textarea></label>
        </div></section>
        <div class="form-actions"><button class="btn btn-ghost" type="button" data-close-modal>Batal</button><button class="btn btn-primary" type="submit">${existing ? 'Simpan Perubahan' : 'Buat Permintaan'}</button></div>
      </form>`, existing ? existing.content_no : 'Workflow terarah');
    const contentForm = $('#content-form');
    const syncProductionMode = () => {
      const internal = contentForm.elements.productionMode.value === 'INTERNAL';
      $('#vendor-assignment-field').hidden = internal;
      $('#vendor-access-section').hidden = internal;
      contentForm.elements.vendorId.disabled = internal;
      contentForm.elements.vendorBriefCollaboration.disabled = internal;
    };
    syncProductionMode();
    contentForm.elements.productionMode.addEventListener('change', syncProductionMode);
    contentForm.querySelector('[data-close-modal]').addEventListener('click', closeModal);
    contentForm.addEventListener('submit', async event => {
      event.preventDefault(); setLoading(true);
      try {
        const form = new FormData(event.currentTarget);
        const body = {};
        for (const [key, value] of form.entries()) if (!['channelIds', 'referenceFiles', 'vendorBriefCollaboration'].includes(key)) body[key] = value;
        body.channelIds = form.getAll('channelIds');
        body.vendorEditPermissions = form.get('vendorBriefCollaboration')
          ? ['brief', 'description', 'caption', 'hashtags', 'call_to_action', 'attachments'] : [];
        if (!body.channelIds.length) throw new Error('Pilih minimal satu channel.');
        const result = await api(existing ? `/api/contents/${existing.id}` : '/api/contents', { method: existing ? 'PATCH' : 'POST', body });
        const contentId = existing?.id || result.item.id;
        const referenceFiles = form.getAll('referenceFiles').filter(file => file instanceof File && file.size);
        let uploadError = null;
        for (const file of referenceFiles) {
          try { await uploadCollaborativeFile(contentId, 'BRIEF', file, 'Referensi permintaan konten'); }
          catch (error) { uploadError = error; break; }
        }
        closeModal();
        toast(uploadError ? `Konten tersimpan, tetapi upload referensi gagal: ${uploadError.message}` : result.reopenedReview ? 'Perubahan disimpan dan review dibuka kembali.' : existing ? 'Konten diperbarui.' : 'Permintaan konten dibuat.', Boolean(uploadError));
        if (existing) await showContentDetail(existing.id); else if (referenceFiles.length) await showContentDetail(contentId); else await openPage(state.currentPage);
      } catch (error) { toast(error.message, true); }
      finally { setLoading(false); }
    });
  } catch (error) { toast(error.message, true); }
}

function assignmentSelect(name, label, role, selected, users, required = false) {
  const rows = users.filter(user => user.role === role);
  return `<label class="field"><span>${escapeHtml(label)}${required ? ' *' : ''}</span><select name="${name}" ${required ? 'required' : ''}><option value="">Belum ditentukan</option>${rows.map(user => `<option value="${attr(user.id)}" ${user.id === selected ? 'selected' : ''}>${escapeHtml(user.name)}</option>`).join('')}</select></label>`;
}

async function showContentDetail(id) {
  setLoading(true);
  try {
    const data = await api(`/api/contents/${encodeURIComponent(id)}`);
    const item = data.item;
    const actions = contentActions(item);
    const mayReviewSimple = item.workflow_type === 'INSTANT' && item.status === 'DRAFT_SUBMITTED' && (state.user.role === 'SUPER_ADMIN' ||
      (state.user.role === 'COORDINATOR' && item.coordinator_id === state.user.id) ||
      (item.production_mode === 'VENDOR' && hasAssistantDelegation('REVIEW_VENDOR', item.coordinator_id)));
    openModal('Detail Konten', `
      <section class="card detail-hero">
        <div class="actions"><span class="brand-chip" style="background:${safeColor(item.brand_color)}">${escapeHtml(item.brand_code)}</span>${item.workflow_type === 'INSTANT' ? '<span class="tag">Alur Sederhana</span>' : ''}${statusHtml(item.status, item.statusLabel)}${priorityHtml(item.priority)}</div>
        <h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.content_no)} · ${escapeHtml(item.channels.join(', ') || 'Belum ada channel')}</p>
      </section>
      ${actions ? `<div class="actions" style="margin:16px 0">${actions}</div>` : ''}
      <div class="detail-grid">
        <div>
          <section class="card detail-section"><div class="card-head"><h3>${item.workflow_type === 'INSTANT' ? 'Materi Final' : 'Brief & Materi'}</h3>${mayReviewSimple ? '<button class="btn btn-ghost btn-small" data-content-action="edit-review-material">Edit Materi Review</button>' : ''}</div>
            ${item.workflow_type === 'INSTANT' ? `<div class="notice success"><strong>${escapeHtml(item.productionModeLabel)}</strong><br>Hasil jadi langsung masuk review Koordinator dan otomatis menjadi aset Media Library setelah disetujui.</div>${item.description ? `<p class="rich-text">${escapeHtml(item.description)}</p>` : ''}` : `<dl class="detail-list">
              ${detailItem('Tujuan', item.objective)}${detailItem('Audiens', item.audience)}
              ${detailItem('Kampanye', item.campaign)}${detailItem('Format', labelize(item.content_type))}
              ${detailItem('Tingkat Persetujuan', item.approval_level === 'SENSITIVE' ? 'Sensitif' : 'Rutin')}${detailItem('Anggaran', rupiah(item.budget))}
            </dl>
            ${vendorMaterialSection(item, data, 'brief', 'Brief Produksi', item.brief)}
            ${vendorMaterialSection(item, data, 'description', 'Deskripsi Produksi', item.description)}`}
            ${vendorMaterialSection(item, data, 'caption', 'Caption', item.caption)}
            ${vendorMaterialSection(item, data, 'hashtags', 'Hashtag', item.hashtags)}
            ${item.workflow_type === 'INSTANT' ? vendorMaterialSection(item, data, 'review_note', 'Note (Catatan)', item.review_note) : vendorMaterialSection(item, data, 'call_to_action', 'Call to Action', item.call_to_action)}
          </section>
          ${item.proposal_origin === 'VENDOR' && item.workflow_type !== 'INSTANT' ? vendorBriefReviewSection(item, data.briefVersions || []) : ''}
          <section class="card detail-section" style="margin-top:16px"><div class="card-head"><h3>Diskusi Produksi</h3><button class="btn btn-primary btn-small" data-content-action="discuss">＋ Pesan / File</button></div>
            ${(data.discussions || []).length ? `<div class="discussion-list">${data.discussions.map(message => `<article class="discussion-item"><div class="avatar">${escapeHtml(message.sender_name.slice(0, 1))}</div><div><strong>${escapeHtml(message.sender_name)}</strong><span class="tag">${phaseLabel(message.phase)}</span><p>${escapeHtml(message.message || '')}</p><small>${dateTime(message.created_at)}</small></div></article>`).join('')}</div>` : emptyInline('Belum ada diskusi. Koordinator dan vendor dapat membahas script, storyboard, materi, serta revisi di sini.')}
          </section>
          <section class="card detail-section" style="margin-top:16px"><div class="card-head"><h3>${data.uploadTaskOnly ? 'File Final untuk Diunggah' : 'Lampiran & Hasil Produksi'}</h3>${mayReviewSimple ? '<button class="btn btn-ghost btn-small" data-content-action="add-review-attachment">＋ Tambah Lampiran Review</button>' : ''}</div>
            ${data.uploadTaskOnly ? '<div class="notice success">Hanya file yang telah dipilih Koordinator sebagai final yang ditampilkan untuk tugas upload ini.</div>' : ''}
            ${inlineBriefUpload(item)}
            ${(data.collaborationFiles || []).length ? `<div class="file-grid">${data.collaborationFiles.map(file => `<article class="file-card"><div class="file-icon">${fileIcon(file.mime_type)}</div><div><span class="tag">${simpleFileRoleLabel(file)} · v${file.version_number}</span>${file.selected_for_upload ? '<span class="status approved">Final untuk Upload</span>' : ''}<strong>${escapeHtml(file.original_name)}</strong><small>${fileSize(file.file_size)} · ${escapeHtml(file.uploaded_by_name)}</small></div><div class="actions">${mediaPreviewButton(file)}<a class="btn btn-ghost btn-small" href="${attr(file.fileUrl)}?download=1">Unduh</a></div></article>`).join('')}</div>` : emptyInline(data.uploadTaskOnly ? 'Koordinator belum memilih file final untuk tugas upload.' : 'Belum ada lampiran Brief & Diskusi atau hasil produksi.')}
          </section>
          <section class="card detail-section" style="margin-top:16px"><h3>Versi Lama</h3>
            ${data.versions.length ? `<div class="table-wrap"><table><thead><tr><th>Versi</th><th>Berkas</th><th>Pengirim</th><th>Waktu</th><th></th></tr></thead><tbody>${data.versions.map(version => `<tr><td>v${version.version_number}${version.is_approved ? ' ✓' : ''}</td><td><span class="cell-title truncate">${escapeHtml(version.original_name)}</span><span class="cell-meta">${fileSize(version.file_size)}</span></td><td>${escapeHtml(version.submitted_by_name)}</td><td>${dateTime(version.created_at)}</td><td><a class="btn btn-ghost btn-small" href="${attr(version.fileUrl)}" target="_blank" rel="noopener">Buka</a></td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Tidak ada file dari versi aplikasi lama.</p>'}
          </section>
          <section class="card detail-section" style="margin-top:16px"><div class="card-head"><h3>Jadwal Platform</h3>${item.status === 'SCHEDULED' && (state.user.role === 'COORDINATOR' || state.user.role === 'SUPER_ADMIN') ? '<button class="btn btn-primary btn-small" data-content-action="add-schedule">＋ Tambah Channel</button>' : ''}</div>
            ${(data.schedules || []).length ? `<div class="schedule-list">${data.schedules.map(schedule => {
              const mayEdit = schedule.status === 'SCHEDULED' && (state.user.role === 'COORDINATOR' || state.user.role === 'SUPER_ADMIN');
              const mayPublish = schedule.status === 'SCHEDULED' && (state.user.role === 'SUPER_ADMIN' || schedule.uploader_id === state.user.id);
              return `<article class="schedule-row"><div><strong>${escapeHtml(schedule.channel_name)}</strong><span>${dateTime(schedule.scheduled_at)} · ${escapeHtml(schedule.uploader_name)}</span></div>${statusHtml(schedule.status)}${mayEdit || mayPublish ? `<div class="actions">${mayEdit ? `<button class="btn btn-ghost btn-small" data-edit-schedule="${attr(schedule.id)}">Edit Jadwal</button>` : ''}${mayPublish ? `<button class="btn btn-success btn-small" data-publish-schedule="${attr(schedule.id)}">Catat Tayang</button>` : ''}</div>` : ''}${schedule.platform_url ? externalLink(schedule.platform_url) : ''}</article>`;
            }).join('')}</div>` : emptyInline('Jadwal dibuat setelah hasil disetujui.')}
          </section>
          <section class="card detail-section" style="margin-top:16px"><h3>Riwayat Tayang</h3>
            ${data.proofs.length ? data.proofs.map(proof => `<div class="notice success" style="margin-bottom:10px"><strong>${escapeHtml(proof.channel_name || 'Publikasi')}</strong> · ${dateTime(proof.published_at)}${proof.platform_url || proof.fileUrl ? `<br>${proof.platform_url ? externalLink(proof.platform_url) : ''}${proof.fileUrl ? ` <a href="${attr(proof.fileUrl)}" target="_blank" rel="noopener">Buka bukti lama</a>` : ''}` : ''}</div>`).join('') : emptyInline('Belum ada konfirmasi tayang')}
          </section>
        </div>
        <div>
          <section class="card detail-section"><h3>Penugasan</h3><dl class="detail-list">
            ${detailItem('Metode Produksi', item.productionModeLabel)}${item.production_mode === 'VENDOR' ? detailItem('Vendor', item.vendor_name) : ''}${item.production_assistant_id ? detailItem('Asisten Produksi', item.production_assistant_name) : ''}${detailItem('Koordinator', item.coordinator_name)}
            ${detailItem('Direksi Terpilih', item.approver_name)}${detailItem('Dibuat oleh', item.created_by_name)}
            ${detailItem('Deadline', dateOnly(item.due_date))}${detailItem('Rencana tayang', dateTime(item.publish_at))}
          </dl></section>
          <section class="card detail-section" style="margin-top:16px"><h3>Aset Referensi</h3>
            ${data.assets.length ? data.assets.map(asset => `<span class="tag" style="margin:0 5px 7px 0">${escapeHtml(asset.title)}</span>`).join('') : '<p class="muted">Belum ada aset ditautkan.</p>'}
            <h3 style="margin-top:18px">Raw Footage</h3>
            ${(data.rawFootage || []).length ? `<div class="file-grid">${data.rawFootage.map(footage => `<article class="file-card"><div class="file-icon">${fileIcon(footage.mime_type)}</div><div><span class="tag">${escapeHtml(rawFootageCategoryLabel(footage.category))}</span><strong>${escapeHtml(footage.title)}</strong><small>${escapeHtml(footage.code)} · ${fileSize(footage.file_size)}</small></div><div class="actions">${mediaPreviewButton(footage)}<a class="btn btn-ghost btn-small" href="${attr(footage.fileUrl)}?download=1">Unduh</a></div></article>`).join('')}</div>` : '<p class="muted">Belum ada foto atau video mentah ditautkan.</p>'}
            <h3 style="margin-top:18px">Link Referensi</h3>
            ${(item.referenceUrls || []).length ? `<div class="reference-list">${item.referenceUrls.map(referenceLink).join('')}</div>` : '<p class="muted">Belum ada link sosial media atau web.</p>'}
          </section>
          ${item.workflow_type === 'INSTANT' ? `<section class="card detail-section" style="margin-top:16px"><div class="card-head"><h3>Approval Koordinator</h3>${item.status === 'DRAFT_SUBMITTED' && !(data.coordinatorApprovals || []).some(row => row.status === 'ACTIVE') && (state.user.role === 'SUPER_ADMIN' || state.user.id === item.created_by || state.user.id === item.coordinator_id) ? '<button class="btn btn-primary btn-small" data-reissue-coordinator-approval>Buat Ulang Link</button>' : ''}</div>
            ${(data.coordinatorApprovals || []).length ? data.coordinatorApprovals.map(approval => `<div class="approval-row"><div><strong>${escapeHtml(approval.coordinator_name)}</strong><small>${dateTime(approval.created_at)}</small></div>${statusHtml(approval.status)}${approval.status === 'ACTIVE' && approval.url ? `<div class="actions"><button class="btn btn-ghost btn-small" data-copy-coordinator-approval="${attr(approval.url)}">Salin Link Approval</button>${approval.canCancel ? `<button class="btn btn-danger btn-small" data-cancel-coordinator-approval="${attr(approval.id)}">Batalkan</button>` : ''}</div>` : ''}</div>`).join('') : '<p class="muted">Link approval belum dibuat.</p>'}
          </section>` : ''}
          <section class="card detail-section" style="margin-top:16px"><h3>Approval Direksi</h3>
            ${(data.directorApprovals || []).length ? data.directorApprovals.map(approval => `<div class="approval-row"><div><strong>${escapeHtml(approval.director_name)}</strong><small>${dateTime(approval.created_at)}</small></div>${statusHtml(approval.status)}${approval.status === 'ACTIVE' && (state.user.role === 'COORDINATOR' || state.user.role === 'SUPER_ADMIN') ? `<div class="actions">${approval.url ? `<button class="btn btn-ghost btn-small" data-copy-approval="${attr(approval.url)}">Salin Link</button>` : ''}<button class="btn btn-danger btn-small" data-cancel-approval="${attr(approval.id)}">Batalkan</button></div>` : ''}</div>`).join('') : '<p class="muted">Belum pernah dikirim ke Direksi.</p>'}
          </section>
          <section class="card detail-section" style="margin-top:16px"><h3>Jejak Workflow</h3><div class="timeline">
            ${data.events.map(event => `<div class="timeline-item"><strong>${escapeHtml(state.statusLabels[event.to_status] || event.to_status)}</strong><p>${escapeHtml(event.actor_name)} · ${dateTime(event.created_at)}${event.note ? `<br>${escapeHtml(event.note)}` : ''}</p></div>`).join('')}
          </div></section>
        </div>
      </div>`, item.content_no);
    bindDetailActions(item, data);
    bindMediaPreviewers($('#modal-body'));
  } catch (error) { toast(error.message, true); }
  finally { setLoading(false); }
}

function vendorEditBadge(data, field) {
  const attribution = data.vendorEditAttributions?.[field];
  return attribution ? `<span class="vendor-edit-badge">✓ Diedit oleh ${escapeHtml(attribution.vendorName)}</span>` : '';
}

function vendorEditStatus(edit) {
  const label = ({ PENDING: 'Menunggu Review', ACCEPTED: 'Diterima', REJECTED: 'Ditolak' })[edit.status] || labelize(edit.status);
  return `<span class="status ${statusClass(edit.status)}">${escapeHtml(label)}</span>`;
}

function vendorMaterialSection(item, data, field, label, value) {
  const edits = (data.vendorEdits || []).filter(edit => edit.field_name === field);
  const pending = edits.find(edit => edit.status === 'PENDING');
  const completed = edits.filter(edit => edit.status !== 'PENDING').slice(0, 5);
  const mayPropose = state.user.role === 'VENDOR' && item.proposal_origin !== 'VENDOR' &&
    (item.vendorEditPermissions || []).includes(field) && ['REQUESTED', 'BRIEFED', 'ASSIGNED', 'REVISION_REQUIRED'].includes(item.status);
  const mayReview = state.user.role === 'SUPER_ADMIN' ||
    (state.user.role === 'COORDINATOR' && item.coordinator_id === state.user.id) || hasAssistantDelegation('REVIEW_VENDOR', item.coordinator_id);
  const max = ({ brief: 5000, description: 2000, caption: 5000, hashtags: 1000, call_to_action: 1000 })[field] || 2000;
  const remaining = Math.max(0, max - String(value || '').length - (value ? (field === 'hashtags' ? 1 : 2) : 0));
  return `<section class="vendor-material-section">
    <header class="vendor-material-header"><h3>${escapeHtml(label)}</h3>${vendorEditBadge(data, field)}</header>
    <div class="vendor-material-body">
      <div class="rich-text muted">${escapeHtml(value || 'Belum diisi.')}</div>
      ${mayPropose && remaining ? `<form class="inline-vendor-edit" data-inline-vendor-edit="${attr(field)}">
        <label class="field"><span>Usulan Vendor</span><textarea name="addedValue" maxlength="${remaining}" required placeholder="Tambahkan usulan tanpa menghapus materi Koordinator">${escapeHtml(pending?.added_value || '')}</textarea><small>Usulan baru aktif setelah diterima Koordinator · maksimal ${number(remaining)} karakter.</small></label>
        <div class="actions"><button class="btn btn-primary btn-small" type="submit">${pending ? 'Perbarui Usulan' : 'Kirim Usulan'}</button>${pending ? '<span class="status pending">Menunggu Review</span>' : ''}</div>
      </form>` : mayPropose ? '<div class="notice warn">Kolom ini sudah mencapai batas karakter dan belum dapat menerima tambahan.</div>' : ''}
      ${pending && !mayPropose ? `<article class="vendor-edit-pending"><div class="card-head"><div><strong>Usulan baru dari ${escapeHtml(pending.vendor_name)}</strong><small>${dateTime(pending.created_at)}</small></div>${vendorEditStatus(pending)}</div><p>${escapeHtml(pending.added_value)}</p>${pending.review_note ? `<small>Catatan Koordinator: ${escapeHtml(pending.review_note)}</small>` : ''}${mayReview ? `<div class="actions"><button class="btn btn-success btn-small" data-review-vendor-edit="${attr(pending.id)}" data-review-action="ACCEPT">Terima</button><button class="btn btn-danger btn-small" data-review-vendor-edit="${attr(pending.id)}" data-review-action="REJECT">Tolak</button></div>` : ''}</article>` : ''}
      ${completed.length ? `<details class="vendor-edit-history"><summary>Riwayat Usulan (${completed.length})</summary><div class="vendor-edit-list">${completed.map(edit => `<article class="vendor-edit-history-row"><div class="card-head"><div><strong>${escapeHtml(edit.vendor_name)}</strong><small>${dateTime(edit.created_at)}</small></div>${vendorEditStatus(edit)}</div><p>${escapeHtml(edit.added_value)}</p>${edit.review_note ? `<small>Catatan Koordinator: ${escapeHtml(edit.review_note)}</small>` : ''}</article>`).join('')}</div></details>` : ''}
    </div>
  </section>`;
}

function inlineBriefUpload(item) {
  const allowed = state.user.role === 'VENDOR' && item.proposal_origin !== 'VENDOR' &&
    (item.vendorEditPermissions || []).includes('attachments') && ['REQUESTED', 'BRIEFED', 'ASSIGNED', 'REVISION_REQUIRED'].includes(item.status);
  if (!allowed) return '';
  return `<form id="inline-brief-upload" class="inline-brief-upload">
    <div class="notice">Tambah lampiran Brief & Diskusi langsung dari sini.</div>
    <div class="form-grid"><label class="field"><span>Lampiran *</span><input type="file" name="file" required accept="image/*,video/*,audio/*,.pdf,.zip,.doc,.docx,.xls,.xlsx,.ppt,.pptx"></label><label class="field"><span>Catatan</span><input name="message" maxlength="2000" placeholder="Keterangan lampiran"></label></div>
    <div id="inline-upload-progress" class="upload-progress" hidden><div><span></span></div><p>Menyiapkan upload…</p></div>
    <button class="btn btn-primary btn-small" type="submit">Upload Lampiran Brief</button>
  </form>`;
}

function contentActions(item) {
  const buttons = [];
  const vendorBriefPending = item.proposal_origin === 'VENDOR' && item.brief_review_status !== 'APPROVED';
  if (item.proposal_origin === 'VENDOR' && state.user.role === 'VENDOR' && item.created_by === state.user.id &&
    item.status === 'REQUESTED' && ['DRAFT', 'REVISION'].includes(item.brief_review_status)) {
    buttons.push('<button class="btn btn-ghost" data-content-action="edit">Edit Usulan</button>');
    buttons.push('<button class="btn btn-primary" data-content-action="submit-vendor-brief">Kirim Brief ke Koordinator</button>');
  } else if (item.workflow_type !== 'INSTANT' && has('content.edit') && item.proposal_origin !== 'VENDOR' && !['PUBLISHED', 'CANCELLED'].includes(item.status)) {
    buttons.push('<button class="btn btn-ghost" data-content-action="edit">Edit & Penugasan</button>');
  }
  if (item.workflow_type === 'INSTANT' && (state.user.role === 'SUPER_ADMIN' || (state.user.role === 'COORDINATOR' && item.coordinator_id === state.user.id)) && !['PUBLISHED', 'CANCELLED'].includes(item.status)) {
    buttons.push('<button class="btn btn-ghost" data-content-action="edit-simple-task">Edit Tugas</button>');
  }
  if (item.proposal_origin === 'VENDOR' && item.status === 'REQUESTED' && item.brief_review_status === 'SUBMITTED' &&
    (state.user.role === 'SUPER_ADMIN' || (state.user.role === 'COORDINATOR' && item.coordinator_id === state.user.id) || hasAssistantDelegation('REVIEW_VENDOR', item.coordinator_id))) {
    buttons.push('<button class="btn btn-success" data-brief-decision="APPROVED">Setujui Brief & Mulai Produksi</button>');
    buttons.push('<button class="btn btn-soft" data-brief-decision="REVISION">Minta Revisi</button>');
    buttons.push('<button class="btn btn-danger" data-brief-decision="REJECTED">Tolak Usulan</button>');
  }
  if (item.workflow_type !== 'INSTANT' && has('content.edit') && item.proposal_origin !== 'VENDOR' && !['PUBLISHED', 'CANCELLED'].includes(item.status)) buttons.push(`<button class="btn btn-ghost" data-content-action="assets">Aset Referensi</button>`);
  if (item.workflow_type !== 'INSTANT' && has('content.edit') && item.proposal_origin !== 'VENDOR' && !['PUBLISHED', 'CANCELLED'].includes(item.status)) buttons.push(`<button class="btn btn-ghost" data-content-action="raw-footage">Pilih Raw Footage</button>`);
  if ((state.user.role === 'COORDINATOR' || state.user.role === 'SUPER_ADMIN') && !['CANCELLED', 'PUBLISHED'].includes(item.status)) buttons.push(`<button class="btn btn-soft" data-content-action="share">Salin Link Ringkasan</button>`);
  if (item.status === 'IN_PRODUCTION' && state.user.role === 'VENDOR') {
    if (item.workflow_type === 'INSTANT' && item.production_mode === 'VENDOR') buttons.push('<button class="btn btn-primary" data-content-action="vendor-result">Upload Hasil Final</button>');
    else buttons.push('<button class="btn btn-primary" data-content-action="submit-result">Kirim Hasil ke Koordinator</button>');
  }
  const assignedAssistant = state.user.role === 'ASSISTANT_COORDINATOR' && item.production_assistant_id === state.user.id;
  if (item.status === 'IN_PRODUCTION' && assignedAssistant) buttons.push('<button class="btn btn-primary" data-content-action="vendor-result">Upload Hasil Final</button>');
  if (item.status === 'IN_PRODUCTION' && item.production_mode === 'INTERNAL' && !item.production_assistant_id && (state.user.role === 'COORDINATOR' || state.user.role === 'SUPER_ADMIN')) buttons.push(`<button class="btn btn-primary" data-content-action="submit-result">Selesaikan Produksi Internal</button>`);
  const mayReviseSimple = item.created_by === state.user.id || assignedAssistant || (state.user.role === 'VENDOR' && item.vendor_id === state.user.vendorId);
  if (item.workflow_type === 'INSTANT' && item.status === 'REVISION_REQUIRED' && mayReviseSimple && has('content.simple_create')) buttons.push('<button class="btn btn-primary" data-content-action="simple-revision">Upload Versi Revisi</button>');
  const mayReviewSimple = state.user.role === 'SUPER_ADMIN' ||
    (state.user.role === 'COORDINATOR' && item.coordinator_id === state.user.id) ||
    (item.production_mode === 'VENDOR' && hasAssistantDelegation('REVIEW_VENDOR', item.coordinator_id));
  if (item.workflow_type === 'INSTANT' && item.status === 'DRAFT_SUBMITTED' && mayReviewSimple) {
    buttons.push('<button class="btn btn-primary" data-content-action="coordinator-review">Tindak Lanjut Review</button>');
  }
  if (item.workflow_type !== 'INSTANT' && ['DRAFT_SUBMITTED', 'IN_REVIEW'].includes(item.status) && (state.user.role === 'COORDINATOR' || state.user.role === 'SUPER_ADMIN')) buttons.push(`<button class="btn btn-primary" data-content-action="director">Kirim ke Direksi</button>`);
  if (item.status === 'APPROVED' && (has('content.schedule') || state.user.role === 'SUPER_ADMIN')) buttons.push(`<button class="btn btn-success" data-content-action="schedule">Buat Jadwal Platform</button>`);
  if (item.workflow_type !== 'INSTANT' && ['APPROVED', 'SCHEDULED', 'PUBLISHED'].includes(item.status) && has('library.manage')) buttons.push(`<button class="btn btn-soft" data-content-action="promote">Jadikan Aset Resmi</button>`);
  for (const next of vendorBriefPending ? [] : state.transitions[item.status] || []) {
    if (item.status === 'APPROVAL_PENDING') continue;
    if (['BRIEFED', 'ASSIGNED', 'DRAFT_SUBMITTED', 'APPROVAL_PENDING', 'SCHEDULED', 'PUBLISHED'].includes(next)) continue;
    const permission = transitionPermission(item, next);
    const delegatedReview = item.production_mode === 'VENDOR' && hasAssistantDelegation('REVIEW_VENDOR', item.coordinator_id) && ['REVISION_REQUIRED', 'APPROVED'].includes(next);
    if (item.workflow_type === 'INSTANT' && ['REVISION_REQUIRED', 'APPROVED', 'APPROVAL_PENDING'].includes(next)) continue;
    if (!has(permission) && !delegatedReview) continue;
    buttons.push(`<button class="btn ${transitionTone(next)}" data-transition="${next}">${transitionLabel(next, item)}</button>`);
  }
  return buttons.join('');
}

function bindDetailActions(item, data = {}) {
  $('[data-content-action="edit"]')?.addEventListener('click', () => showContentForm(item));
  $('[data-content-action="edit-simple-task"]')?.addEventListener('click', () => showSimpleTaskEditForm(item));
  $('[data-content-action="submit-vendor-brief"]')?.addEventListener('click', () => submitVendorBrief(item));
  document.querySelectorAll('[data-content-action="discuss"]').forEach(button => button.addEventListener('click', () => showDiscussionForm(item)));
  $('[data-content-action="share"]')?.addEventListener('click', () => showShareForm(item, data.collaborationFiles || []));
  $('[data-content-action="submit-result"]')?.addEventListener('click', () => submitProductionResult(item));
  $('[data-content-action="vendor-result"]')?.addEventListener('click', () => showVendorTaskResultForm(item));
  $('[data-content-action="simple-revision"]')?.addEventListener('click', () => showSimpleRevisionForm(item));
  document.querySelectorAll('[data-content-action="edit-review-material"]').forEach(button => button.addEventListener('click', () => showReviewMaterialForm(item)));
  $('[data-content-action="add-review-attachment"]')?.addEventListener('click', () => showReviewAttachmentForm(item));
  $('[data-content-action="coordinator-review"]')?.addEventListener('click', () => showCoordinatorReviewForm(item, data.collaborationFiles || []));
  $('[data-content-action="director"]')?.addEventListener('click', () => showDirectorApprovalForm(item, data.collaborationFiles || []));
  $('[data-content-action="schedule"]')?.addEventListener('click', () => showScheduleForm(item, data.schedules || []));
  $('[data-content-action="add-schedule"]')?.addEventListener('click', () => showScheduleForm(item, data.schedules || []));
  $('[data-content-action="assets"]')?.addEventListener('click', () => showContentAssetsForm(item));
  $('[data-content-action="raw-footage"]')?.addEventListener('click', () => showContentRawFootageForm(item));
  $('[data-content-action="promote"]')?.addEventListener('click', () => showPromoteForm(item));
  document.querySelectorAll('[data-edit-schedule]').forEach(button => button.addEventListener('click', () => {
    const schedule = (data.schedules || []).find(row => row.id === button.dataset.editSchedule);
    if (schedule) showEditScheduleForm(item, schedule, data.schedules || []);
  }));
  document.querySelectorAll('[data-publish-schedule]').forEach(button => button.addEventListener('click', () => {
    const schedule = (data.schedules || []).find(row => row.id === button.dataset.publishSchedule);
    if (schedule) showSchedulePublicationForm(item, schedule);
  }));
  document.querySelectorAll('[data-cancel-approval]').forEach(button => button.addEventListener('click', () => cancelDirectorApproval(item, button.dataset.cancelApproval)));
  document.querySelectorAll('[data-copy-approval]').forEach(button => button.addEventListener('click', async () => {
    const url = new URL(button.dataset.copyApproval, window.location.origin).href;
    await navigator.clipboard.writeText(url);
    toast('Link approval disalin. PIN tetap hanya diketahui Direksi.');
  }));
  document.querySelectorAll('[data-copy-coordinator-approval]').forEach(button => button.addEventListener('click', async () => {
    const url = new URL(button.dataset.copyCoordinatorApproval, window.location.origin).href;
    await navigator.clipboard.writeText(url);
    toast('Link approval disalin. Koordinator cukup membukanya dan memasukkan PIN pribadi.');
  }));
  document.querySelectorAll('[data-cancel-coordinator-approval]').forEach(button => button.addEventListener('click', async () => {
    if (!confirm('Batalkan link approval Koordinator ini?')) return;
    await api(`/api/contents/${item.id}/coordinator-approvals/${button.dataset.cancelCoordinatorApproval}/cancel`, { method: 'POST', body: {} });
    toast('Link approval dibatalkan.'); await showContentDetail(item.id);
  }));
  $('[data-reissue-coordinator-approval]')?.addEventListener('click', async () => {
    const result = await api(`/api/contents/${item.id}/coordinator-approvals`, { method: 'POST', body: {} });
    await navigator.clipboard.writeText(new URL(result.url, window.location.origin).href);
    toast('Link baru dibuat dan disalin.'); await showContentDetail(item.id);
  });
  document.querySelectorAll('[data-inline-vendor-edit]').forEach(form => form.addEventListener('submit', async event => {
    event.preventDefault(); setLoading(true);
    try {
      const values = new FormData(event.currentTarget);
      await api(`/api/contents/${item.id}/vendor-edits`, { method: 'POST', body: {
        fieldName: event.currentTarget.dataset.inlineVendorEdit, addedValue: values.get('addedValue')
      } });
      toast('Usulan dikirim kepada Koordinator.');
      await showContentDetail(item.id);
    } catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  }));
  $('#inline-brief-upload')?.addEventListener('submit', async event => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const file = values.get('file');
    if (!(file instanceof File) || !file.size) return toast('Pilih lampiran Brief.', true);
    try {
      event.currentTarget.querySelector('button[type="submit"]').disabled = true;
      await uploadCollaborativeFile(item.id, 'BRIEF', file, values.get('message'), '#inline-upload-progress');
      toast('Lampiran Brief berhasil diunggah.');
      await showContentDetail(item.id);
    } catch (error) { toast(error.message, true); }
  });
  document.querySelectorAll('[data-review-vendor-edit]').forEach(button => button.addEventListener('click', async () => {
    const action = button.dataset.reviewAction;
    const note = window.prompt(action === 'ACCEPT' ? 'Catatan penerimaan (opsional):' : 'Alasan penolakan (opsional):', '');
    if (note == null) return;
    setLoading(true);
    try {
      await api(`/api/contents/${item.id}/vendor-edits/${button.dataset.reviewVendorEdit}/review`, { method: 'POST', body: { action, note } });
      toast(action === 'ACCEPT' ? 'Usulan vendor diterima.' : 'Usulan vendor ditolak.');
      await showContentDetail(item.id);
    } catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  }));
  document.querySelectorAll('[data-brief-decision]').forEach(button => button.addEventListener('click', () => reviewVendorBrief(item, button.dataset.briefDecision)));
  document.querySelectorAll('[data-transition]').forEach(button => button.addEventListener('click', () => showTransitionForm(item, button.dataset.transition)));
}

function showReviewMaterialForm(item) {
  openModal('Edit Materi Review', `<form id="review-material-form"><div class="notice">Perubahan menjadi materi terbaru dan akan terlihat pada approval serta tugas Petugas Upload.</div>
    <label class="field" style="margin-top:16px"><span>Caption</span><textarea name="caption" maxlength="5000">${escapeHtml(item.caption || '')}</textarea></label>
    <div class="form-grid" style="margin-top:14px"><label class="field"><span>Hashtag</span><input name="hashtags" maxlength="1000" value="${attr(item.hashtags || '')}"></label><label class="field"><span>Note (Catatan)</span><input name="reviewNote" maxlength="1000" value="${attr(item.review_note || '')}"></label></div>
    <div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">Simpan Materi Review</button></div></form>`, item.content_no);
  $('#review-material-form [data-close-modal]').addEventListener('click', () => showContentDetail(item.id));
  $('#review-material-form').addEventListener('submit', async event => {
    event.preventDefault(); setLoading(true);
    try {
      const values = new FormData(event.currentTarget);
      await api(`/api/simple-contents/${item.id}/review-material`, { method: 'PATCH', body: {
        caption: values.get('caption'), hashtags: values.get('hashtags'), reviewNote: values.get('reviewNote')
      } });
      toast('Materi review berhasil diperbarui.'); await showContentDetail(item.id);
    } catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  });
}

function showReviewAttachmentForm(item) {
  openModal('Tambah Lampiran Review', `<form id="review-attachment-form"><div class="notice">Lampiran diberi label khusus dan tidak otomatis menjadi file final. Pilih file tersebut pada tahap Tindak Lanjut Review jika harus diteruskan kepada Direksi atau Petugas Upload.</div>
    <label class="field" style="margin-top:16px"><span>File lampiran *</span><input type="file" name="file" required accept="image/*,video/*,audio/*,.pdf,.zip,.doc,.docx,.xls,.xlsx,.ppt,.pptx"><small>Maksimal ${number(state.config.maxCollaborationUploadMb || 500)} MB.</small></label>
    <div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">Upload Lampiran</button></div></form>`, item.content_no);
  $('#review-attachment-form [data-close-modal]').addEventListener('click', () => showContentDetail(item.id));
  $('#review-attachment-form').addEventListener('submit', async event => {
    event.preventDefault(); setLoading(true);
    try {
      await api(`/api/simple-contents/${item.id}/review-attachments`, { method: 'POST', body: new FormData(event.currentTarget) });
      toast('Lampiran review berhasil ditambahkan.'); await showContentDetail(item.id);
    } catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  });
}

async function showCoordinatorReviewForm(item, files = []) {
  try {
    const assignments = await loadAssignments();
    const directors = assignments.users.filter(user => user.role === 'MANAGEMENT');
    const productionFiles = files.filter(file => file.phase === 'PRODUCTION_RESULT');
    const recommended = new Set();
    const mains = productionFiles.filter(file => file.file_role === 'MAIN');
    const latestVersion = Math.max(0, ...mains.map(file => Number(file.version_number)));
    const latestCover = productionFiles.filter(file => file.file_role === 'COVER').sort((a,b) => Number(b.version_number)-Number(a.version_number))[0];
    for (const file of mains) if (Number(file.version_number) === latestVersion) recommended.add(file.id);
    if (latestCover) recommended.add(latestCover.id);
    openModal('Tindak Lanjut Review', `<form id="coordinator-review-form">
      <div class="notice">Pilih keputusan setelah memeriksa hasil produksi. Keputusan dari akun ini tidak memerlukan PIN dan otomatis menonaktifkan link review Koordinator.</div>
      <div class="check-row" style="margin-top:16px">
        <label class="check"><input type="radio" name="decision" value="APPROVED" checked><span><strong>Setujui sebagai Final</strong><br><small>Konten disetujui dan otomatis masuk Media Library.</small></span></label>
        <label class="check"><input type="radio" name="decision" value="DIRECTOR"><span><strong>Teruskan ke Direksi</strong><br><small>Buat link persetujuan Direksi untuk hasil ini.</small></span></label>
        <label class="check"><input type="radio" name="decision" value="REVISION"><span><strong>Minta Revisi</strong><br><small>Kembalikan hasil kepada pembuat atau Vendor dengan catatan.</small></span></label>
      </div>
      <section class="form-section" style="margin-top:16px"><h3>File Final untuk Proses Upload *</h3><p class="muted">Hanya file yang dicentang yang diteruskan kepada Direksi dan Petugas Upload.</p><div class="check-row">${productionFiles.length ? productionFiles.map(file => `<label class="check"><input type="checkbox" name="fileIds" value="${attr(file.id)}" ${(file.selected_for_upload || recommended.has(file.id)) ? 'checked' : ''}><span><strong>${escapeHtml(file.original_name)}</strong><br><small>${escapeHtml(simpleFileRoleLabel(file))} · ${fileSize(file.file_size)} · v${file.version_number}</small></span></label>`).join('') : '<p class="muted">Belum ada hasil produksi.</p>'}</div></section>
      <label id="coordinator-review-director" class="field" style="margin-top:16px" hidden><span>Direksi yang dituju *</span><select name="directorId"><option value="">Pilih satu Direksi</option>${directors.map(user => `<option value="${attr(user.id)}" ${user.approval_pin_set ? '' : 'disabled'}>${escapeHtml(user.name)}${user.approval_pin_set ? '' : ' — PIN belum dibuat'}</option>`).join('')}</select><small>Direksi membuka link menggunakan PIN approval pribadinya.</small></label>
      <label class="field" style="margin-top:16px"><span id="coordinator-review-note-label">Catatan keputusan (opsional)</span><textarea name="note" maxlength="2000" placeholder="Tuliskan catatan untuk pembuat konten atau Direksi"></textarea></label>
      <div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">Lanjutkan</button></div>
    </form>`, item.content_no);
    const form = $('#coordinator-review-form');
    const directorField = $('#coordinator-review-director');
    const note = form.elements.note;
    const noteLabel = $('#coordinator-review-note-label');
    const syncDecision = () => {
      const decision = new FormData(form).get('decision');
      directorField.hidden = decision !== 'DIRECTOR';
      form.elements.directorId.required = decision === 'DIRECTOR';
      note.required = decision === 'REVISION';
      noteLabel.textContent = decision === 'REVISION' ? 'Catatan revisi *' : decision === 'DIRECTOR' ? 'Catatan untuk Direksi (opsional)' : 'Catatan keputusan (opsional)';
    };
    form.querySelectorAll('input[name="decision"]').forEach(input => input.addEventListener('change', syncDecision));
    syncDecision();
    form.querySelector('[data-close-modal]').addEventListener('click', () => showContentDetail(item.id));
    form.addEventListener('submit', async event => {
      event.preventDefault(); setLoading(true);
      try {
        const values = new FormData(event.currentTarget);
        const decision = values.get('decision');
        const fileIds = values.getAll('fileIds');
        if (decision !== 'REVISION' && !fileIds.length) return toast('Pilih minimal satu file final untuk proses upload.', true);
        const result = await api(`/api/contents/${item.id}/coordinator-decision`, { method: 'POST', body: {
          decision, directorId: values.get('directorId'), note: values.get('note'), fileIds
        } });
        if (decision === 'DIRECTOR') {
          const url = new URL(result.directorApprovalUrl, window.location.origin).href;
          openModal('Link Approval Direksi Siap', `<div class="approval-secret"><div class="success-mark">✓</div><h3>${escapeHtml(result.directorName)}</h3><p class="muted">Bagikan link ini kepada Direksi. PIN tetap hanya diketahui oleh Direksi.</p><label class="field"><span>Link approval</span><input id="coordinator-director-url" readonly value="${attr(url)}"></label><div class="actions"><button class="btn btn-primary" id="copy-coordinator-director-url">Salin Link</button><button class="btn btn-ghost" data-close-modal>Tutup</button></div></div>`, item.content_no);
          $('#copy-coordinator-director-url').addEventListener('click', async () => { await navigator.clipboard.writeText(`${item.title}\n${url}`); toast('Link approval Direksi disalin.'); });
          $('#modal-body [data-close-modal]').addEventListener('click', () => showContentDetail(item.id));
        } else {
          toast(decision === 'APPROVED' ? 'Hasil produksi disetujui sebagai final.' : 'Permintaan revisi dikirim.');
          await showContentDetail(item.id);
        }
      } catch (error) { toast(error.message, true); }
      finally { setLoading(false); }
    });
  } catch (error) { toast(error.message, true); }
}

function vendorBriefReviewSection(item, versions) {
  const labels = { DRAFT: 'Draft Vendor', SUBMITTED: 'Menunggu review Koordinator', REVISION: 'Perlu revisi', APPROVED: 'Brief disetujui', REJECTED: 'Usulan ditolak' };
  return `<section class="card detail-section" style="margin-top:16px"><div class="card-head"><div><h3>Review Brief Vendor</h3><p class="muted">${escapeHtml(labels[item.brief_review_status] || item.brief_review_status)}</p></div></div>
    ${versions.length ? `<div class="table-wrap"><table><thead><tr><th>Versi</th><th>Dikirim</th><th>Keputusan</th><th>Catatan Koordinator</th></tr></thead><tbody>
      ${versions.map(version => `<tr><td>v${version.version_number}</td><td>${escapeHtml(version.submitted_by_name)}<span class="cell-meta">${dateTime(version.submitted_at)}</span></td><td>${statusHtml(version.decision)}</td><td>${escapeHtml(version.review_note || '-')}</td></tr>`).join('')}
    </tbody></table></div>` : '<p class="muted">Brief belum pernah dikirim untuk review.</p>'}</section>`;
}

async function submitVendorBrief(item) {
  if (!window.confirm('Kirim brief ini kepada Koordinator? Materi akan terkunci selama proses review.')) return;
  setLoading(true);
  try {
    await api(`/api/contents/${item.id}/vendor-brief/submit`, { method: 'POST', body: {} });
    toast('Brief dikirim kepada Koordinator.');
    await showContentDetail(item.id);
  } catch (error) { toast(error.message, true); }
  finally { setLoading(false); }
}

function reviewVendorBrief(item, decision) {
  const title = ({ APPROVED: 'Setujui Brief Vendor', REVISION: 'Minta Revisi Brief', REJECTED: 'Tolak Usulan Vendor' })[decision];
  const requiresNote = decision !== 'APPROVED';
  openModal(title, `<form id="brief-review-form">
    <div class="notice ${requiresNote ? 'warn' : 'success'}">${decision === 'APPROVED' ? 'Brief yang disetujui langsung masuk ke tahap Produksi Vendor.' : 'Keputusan dan catatan akan dikirim kepada Vendor.'}</div>
    <label class="field" style="margin-top:16px"><span>Catatan ${requiresNote ? '*' : '(opsional)'}</span><textarea name="note" maxlength="2000" ${requiresNote ? 'required' : ''}></textarea></label>
    <div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn ${decision === 'APPROVED' ? 'btn-success' : decision === 'REJECTED' ? 'btn-danger' : 'btn-primary'}">Konfirmasi</button></div>
  </form>`, item.content_no);
  $('#brief-review-form [data-close-modal]').addEventListener('click', closeModal);
  $('#brief-review-form').addEventListener('submit', async event => {
    event.preventDefault();
    setLoading(true);
    try {
      await api(`/api/contents/${item.id}/vendor-brief/review`, { method: 'POST', body: { decision, note: new FormData(event.currentTarget).get('note') } });
      toast(decision === 'APPROVED' ? 'Brief disetujui dan Produksi Vendor dimulai.' : decision === 'REVISION' ? 'Brief dikembalikan untuk revisi.' : 'Usulan Vendor ditolak.');
      await showContentDetail(item.id);
    } catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  });
}

function transitionPermission(item, next) {
  const map = {
    BRIEFED: 'content.edit', ASSIGNED: 'content.assign', IN_PRODUCTION: item.status === 'REVISION_REQUIRED' && item.production_mode !== 'INTERNAL' ? 'content.production' : 'content.approve_production',
    IN_REVIEW: 'content.review', REVISION_REQUIRED: 'content.review', APPROVAL_PENDING: 'content.review',
    APPROVED: 'content.review',
    SCHEDULED: 'content.schedule', CANCELLED: 'content.edit'
  };
  return map[next];
}

function transitionLabel(status, item = null) {
  if (status === 'IN_PRODUCTION' && item?.status === 'REVISION_REQUIRED') return item.production_mode === 'INTERNAL' ? 'Mulai Revisi Internal' : 'Mulai Revisi Produksi';
  if (status === 'IN_PRODUCTION') return 'Setujui Brief & Mulai Produksi';
  return ({ IN_REVIEW: 'Mulai Review', REVISION_REQUIRED: 'Kirim Revisi', APPROVAL_PENDING: 'Kirim ke Direksi', APPROVED: 'Setujui Tanpa Direksi', SCHEDULED: 'Jadwalkan', CANCELLED: 'Batalkan' })[status] || (state.statusLabels[status] || status);
}

function transitionTone(status) {
  if (status === 'REVISION_REQUIRED' || status === 'CANCELLED') return 'btn-danger';
  if (status === 'APPROVED' || status === 'SCHEDULED') return 'btn-success';
  return 'btn-primary';
}

function showTransitionForm(item, toStatus) {
  const requiresNote = toStatus === 'REVISION_REQUIRED';
  openModal(transitionLabel(toStatus, item), `<form id="transition-form">
    <div class="notice ${requiresNote ? 'warn' : ''}">Status akan berubah dari <strong>${escapeHtml(item.statusLabel)}</strong> menjadi <strong>${escapeHtml(state.statusLabels[toStatus] || toStatus)}</strong>.</div>
    <label class="field" style="margin-top:16px"><span>${requiresNote ? 'Catatan revisi *' : 'Catatan keputusan'}</span><textarea name="note" maxlength="2000" ${requiresNote ? 'required' : ''} placeholder="Tuliskan catatan yang membantu tahap berikutnya"></textarea></label>
    <div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn ${transitionTone(toStatus)}">Konfirmasi</button></div>
  </form>`, item.content_no);
  $('#transition-form [data-close-modal]').addEventListener('click', closeModal);
  $('#transition-form').addEventListener('submit', async event => {
    event.preventDefault(); setLoading(true);
    try {
      const note = new FormData(event.currentTarget).get('note');
      await api(`/api/contents/${item.id}/transition`, { method: 'POST', body: { toStatus, note } });
      toast(`Status diperbarui menjadi ${state.statusLabels[toStatus] || toStatus}.`);
      await showContentDetail(item.id);
    } catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  });
}

function phaseLabel(phase) {
  return ({ BRIEF: 'Brief & Diskusi', PRE_PRODUCTION: 'Brief & Diskusi (arsip)', PRODUCTION_RESULT: 'Produksi & Hasil' })[phase] || phase;
}

function simpleFileRoleLabel(file) {
  if (file.file_role === 'COVER') return 'Cover Media Sosial';
  if (file.file_role === 'ATTACHMENT') return 'Lampiran Koordinator';
  return file.phase === 'PRODUCTION_RESULT' ? 'Hasil Produksi' : phaseLabel(file.phase);
}

function fileIcon(mime = '') {
  if (mime.startsWith('image/')) return '▧';
  if (mime.startsWith('video/')) return '▶';
  if (mime.startsWith('audio/')) return '♫';
  if (mime === 'application/pdf') return 'PDF';
  return '⇩';
}

function defaultDiscussionPhase(item) {
  if (['REQUESTED', 'BRIEFED', 'ASSIGNED'].includes(item.status)) return 'BRIEF';
  return 'PRODUCTION_RESULT';
}

function showDiscussionForm(item) {
  const phase = defaultDiscussionPhase(item);
  openModal('Diskusi & Upload', `<form id="discussion-form">
    <div class="notice">Pesan dan file tersimpan sesuai tahap. Upload file tidak akan mengubah status sebelum tombol proses berikutnya ditekan.</div>
    <div class="form-grid" style="margin-top:16px">
      <label class="field"><span>Tahap</span><select name="phase">${optionsHtml([
        ['BRIEF','Brief & Diskusi'],['PRODUCTION_RESULT','Produksi, Hasil & Revisi']
      ], phase)}</select></label>
      <label class="field"><span>Lampiran (opsional)</span><input type="file" name="file" accept="image/*,video/*,audio/*,.pdf,.zip,.doc,.docx,.xls,.xlsx,.ppt,.pptx"></label>
      <label class="field full"><span>Pesan / Catatan</span><textarea name="message" maxlength="5000" placeholder="Bahas script, storyboard, isi materi, hasil, atau revisi..."></textarea></label>
    </div>
    <div id="upload-progress" class="upload-progress" hidden><div><span></span></div><p>Menyiapkan upload…</p></div>
    <div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">Kirim</button></div>
  </form>`, item.content_no);
  $('#discussion-form [data-close-modal]').addEventListener('click', closeModal);
  $('#discussion-form').addEventListener('submit', async event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const file = form.get('file');
    const message = String(form.get('message') || '').trim();
    const selectedPhase = form.get('phase');
    if (!(file instanceof File) || !file.size) {
      if (!message) return toast('Isi pesan atau pilih file.', true);
      setLoading(true);
      try {
        await api(`/api/contents/${item.id}/messages`, { method: 'POST', body: { phase: selectedPhase, message } });
        toast('Pesan diskusi terkirim.');
        await showContentDetail(item.id);
      } catch (error) { toast(error.message, true); }
      finally { setLoading(false); }
      return;
    }
    try {
      event.currentTarget.querySelector('button[type="submit"]').disabled = true;
      await uploadCollaborativeFile(item.id, selectedPhase, file, message);
      toast('File berhasil diunggah. Status belum berubah.');
      await showContentDetail(item.id);
    } catch (error) { toast(error.message, true); }
  });
}

async function uploadCollaborativeFile(contentId, phase, file, message, progressSelector = '#upload-progress') {
  const progress = $(progressSelector);
  progress.hidden = false;
  const bar = progress.querySelector('span');
  const label = progress.querySelector('p');
  const session = await api(`/api/contents/${contentId}/uploads/init`, { method: 'POST', body: {
    phase, filename: file.name, mimeType: file.type || 'application/octet-stream', totalSize: file.size, message
  }});
  let offset = session.receivedSize || 0;
  let index = session.nextChunk || 0;
  try {
    while (offset < file.size) {
      const chunk = file.slice(offset, Math.min(offset + session.chunkSize, file.size));
      const response = await fetch(`/api/uploads/${session.id}/chunks/${index}`, {
        method: 'PUT', credentials: 'same-origin', headers: { 'Content-Type': 'application/octet-stream' }, body: chunk
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || 'Upload terhenti.');
      offset = payload.receivedSize;
      index = payload.nextChunk;
      const percent = Math.min(100, Math.round(offset * 100 / file.size));
      bar.style.width = `${percent}%`;
      label.textContent = `Mengunggah ${percent}% · ${fileSize(offset)} dari ${fileSize(file.size)}`;
    }
    label.textContent = 'Menyimpan dan memverifikasi file…';
    return await api(`/api/uploads/${session.id}/complete`, { method: 'POST', body: {} });
  } catch (error) {
    await api(`/api/uploads/${session.id}`, { method: 'DELETE' }).catch(() => {});
    throw error;
  }
}

function submitProductionResult(item) {
  const internal = item.production_mode === 'INTERNAL';
  openModal(internal ? 'Selesaikan Produksi Internal' : 'Kirim Hasil ke Koordinator', `<form id="submit-result-form">
    <div class="notice warn">Pastikan hasil final sudah diunggah pada tahap <strong>Hasil Produksi</strong>. ${internal ? 'Konten akan masuk ke tahap keputusan approval.' : 'Setelah dikirim, Koordinator akan melakukan review.'}</div>
    <label class="field" style="margin-top:16px"><span>Catatan hasil</span><textarea name="note" maxlength="2000" placeholder="Versi final, perubahan terakhir, atau hal yang perlu diperiksa"></textarea></label>
    <div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">Kirim untuk Review</button></div>
  </form>`, item.content_no);
  $('#submit-result-form [data-close-modal]').addEventListener('click', closeModal);
  $('#submit-result-form').addEventListener('submit', async event => {
    event.preventDefault(); setLoading(true);
    try {
      await api(`/api/contents/${item.id}/submit-result`, { method: 'POST', body: { note: new FormData(event.currentTarget).get('note') } });
      toast(internal ? 'Produksi internal selesai dan siap diproses untuk approval.' : 'Hasil produksi dikirim ke Koordinator.');
      await showContentDetail(item.id);
    } catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  });
}

function shareFileChecks(files, phase = null) {
  const rows = phase ? files.filter(file => file.phase === phase) : files;
  return rows.map(file => `<label class="check file-check"><input type="checkbox" name="fileIds" value="${attr(file.id)}"><span><strong>${escapeHtml(file.original_name)}</strong><small>${phaseLabel(file.phase)} · ${fileSize(file.file_size)}</small></span></label>`).join('') || '<p class="muted">Belum ada file yang dapat dipilih.</p>';
}

async function showShareForm(item, files) {
  let history;
  try { history = (await api(`/api/contents/${item.id}/share-links`)).items; }
  catch (error) { return toast(error.message, true); }
  const linkStatus = link => link.revoked_at ? ['Dibatalkan', 'cancelled'] : new Date(link.expires_at) <= new Date() ? ['Kedaluwarsa', 'expired'] : ['Aktif', 'active'];
  openModal('Bagikan Ringkasan Materi', `<form id="share-form">
    <div class="notice">Link berisi snapshot judul, brief, script/caption, dan lampiran terpilih. Terbuka tanpa login selama tepat 12 jam; catatan internal dan anggaran tidak disertakan.</div>
    <div class="form-section" style="margin-top:16px"><h3>Lampiran yang ikut dibagikan</h3><div class="check-row">${shareFileChecks(files)}</div></div>
    <div class="form-section"><h3>Riwayat Link</h3><div class="schedule-list">${history.length ? history.map(link => { const status = linkStatus(link); return `<article class="schedule-row"><div><strong>Dibuat ${dateTime(link.created_at)}</strong><span>Berakhir ${dateTime(link.expires_at)} · ${number(link.view_count)} kali dibuka</span></div><span class="status ${status[1]}">${status[0]}</span>${status[1] === 'active' ? `<button type="button" class="btn btn-danger btn-small" data-revoke-share="${attr(link.id)}">Batalkan</button>` : ''}</article>`; }).join('') : '<p class="muted">Belum ada link ringkasan.</p>'}</div></div>
    <div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">Buat & Salin Link</button></div>
  </form>`, item.content_no);
  $('#share-form [data-close-modal]').addEventListener('click', closeModal);
  document.querySelectorAll('[data-revoke-share]').forEach(button => button.addEventListener('click', async () => {
    setLoading(true);
    try { await api(`/api/contents/${item.id}/share-links/${button.dataset.revokeShare}/revoke`, { method: 'POST', body: {} }); toast('Link ringkasan dibatalkan.'); await showShareForm(item, files); }
    catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  }));
  $('#share-form').addEventListener('submit', async event => {
    event.preventDefault(); setLoading(true);
    try {
      const fileIds = new FormData(event.currentTarget).getAll('fileIds');
      const result = await api(`/api/contents/${item.id}/share-links`, { method: 'POST', body: { fileIds } });
      const url = new URL(result.url, window.location.origin).href;
      if (navigator.share) await navigator.share({ title: item.title, text: `Ringkasan materi ${item.content_no}`, url }).catch(() => navigator.clipboard.writeText(url));
      else await navigator.clipboard.writeText(url);
      closeModal(); toast('Link ringkasan disalin. Berlaku 12 jam.');
    } catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  });
}

async function showDirectorApprovalForm(item, files) {
  try {
    const assignments = await loadAssignments();
    const directors = assignments.users.filter(user => user.role === 'MANAGEMENT');
    const finalFiles = files.filter(file => file.phase === 'PRODUCTION_RESULT');
    openModal('Kirim Approval ke Direksi', `<form id="director-form">
      <div class="notice warn">Link tidak kedaluwarsa otomatis dan dapat dibatalkan Koordinator. PIN adalah PIN pribadi milik Direksi, tidak dibuat atau ditampilkan kepada Koordinator.</div>
      <label class="field" style="margin-top:16px"><span>Direksi yang dituju *</span><select name="directorId" required><option value="">Pilih satu Direksi</option>${directors.map(user => `<option value="${attr(user.id)}" ${user.approval_pin_set ? '' : 'disabled'}>${escapeHtml(user.name)}${user.approval_pin_set ? '' : ' — PIN belum dibuat'}</option>`).join('')}</select><small>Direksi menyiapkan PIN 8 digit dari menu Profil.</small></label>
      <div class="form-section" style="margin-top:16px"><h3>Versi final yang disetujui *</h3><div class="check-row">${shareFileChecks(finalFiles)}</div></div>
      <div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">Buat Link Approval</button></div>
    </form>`, item.content_no);
    $('#director-form [data-close-modal]').addEventListener('click', closeModal);
    $('#director-form').addEventListener('submit', async event => {
      event.preventDefault(); setLoading(true);
      try {
        const form = new FormData(event.currentTarget);
        const result = await api(`/api/contents/${item.id}/director-approvals`, { method: 'POST', body: { directorId: form.get('directorId'), fileIds: form.getAll('fileIds') } });
        const url = new URL(result.url, window.location.origin).href;
        openModal('Link Approval Siap', `<div class="approval-secret"><div class="success-mark">✓</div><h3>${escapeHtml(result.director)}</h3><p class="muted">Bagikan link ini kepada Direksi. Direksi membukanya memakai PIN approval pribadinya.</p><label class="field"><span>Link approval</span><input id="approval-url" readonly value="${attr(url)}"></label><div class="notice success" style="margin-top:14px">PIN tidak ditampilkan karena hanya dimiliki oleh akun Direksi.</div><div class="actions"><button class="btn btn-primary" id="copy-approval">Salin Link</button><button class="btn btn-ghost" data-close-modal>Tutup</button></div></div>`, item.content_no);
        $('#copy-approval').addEventListener('click', async () => { await navigator.clipboard.writeText(`${item.title}\n${url}`); toast('Link approval disalin.'); });
        $('#modal-body [data-close-modal]').addEventListener('click', () => showContentDetail(item.id));
      } catch (error) { toast(error.message, true); }
      finally { setLoading(false); }
    });
  } catch (error) { toast(error.message, true); }
}

async function cancelDirectorApproval(item, approvalId) {
  const note = window.prompt('Alasan pembatalan link approval (opsional):', '') ?? null;
  if (note == null) return;
  setLoading(true);
  try {
    await api(`/api/contents/${item.id}/director-approvals/${approvalId}/cancel`, { method: 'POST', body: { note } });
    toast('Link approval dibatalkan.');
    await showContentDetail(item.id);
  } catch (error) { toast(error.message, true); }
  finally { setLoading(false); }
}

async function showScheduleForm(item, existingSchedules = []) {
  try {
    const assignments = await loadAssignments();
    const uploaders = assignments.users.filter(user => ['UPLOADER', 'ASSISTANT_COORDINATOR'].includes(user.role));
    const usedChannels = new Set(existingSchedules.filter(schedule => schedule.status !== 'CANCELLED').map(schedule => schedule.channel_id));
    const availableChannels = state.channels.filter(channel => !usedChannels.has(channel.id));
    const adding = item.status === 'SCHEDULED';
    if (!availableChannels.length) return toast('Semua channel aktif sudah memiliki jadwal.', true);
    openModal(adding ? 'Tambah Channel Upload' : 'Jadwal per Platform', `<form id="schedule-form">
      <div class="notice success">Pilih channel tambahan beserta waktu dan petugasnya. Channel yang sudah dijadwalkan tidak dapat diduplikasi.</div>
      <div class="platform-plans">${availableChannels.map(channel => `<article class="platform-plan"><label class="check"><input type="checkbox" data-plan-check value="${attr(channel.id)}"><strong>${escapeHtml(channel.name)}</strong></label><div class="form-grid"><label class="field"><span>Waktu tayang</span><input type="datetime-local" data-plan-time value="${attr(toLocalDateTime(item.publish_at || new Date().toISOString()))}"></label><label class="field"><span>Petugas upload</span><select data-plan-uploader><option value="">Pilih petugas</option>${uploaders.map(user => `<option value="${attr(user.id)}">${escapeHtml(user.name)}</option>`).join('')}</select></label></div></article>`).join('')}</div>
      <div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-success">${adding ? 'Tambah Jadwal' : 'Simpan Jadwal'}</button></div>
    </form>`, item.content_no);
    $('#schedule-form [data-close-modal]').addEventListener('click', closeModal);
    $('#schedule-form').addEventListener('submit', async event => {
      event.preventDefault();
      const plans = [...event.currentTarget.querySelectorAll('.platform-plan')].filter(row => row.querySelector('[data-plan-check]').checked).map(row => ({
        channelId: row.querySelector('[data-plan-check]').value,
        scheduledAt: row.querySelector('[data-plan-time]').value,
        uploaderId: row.querySelector('[data-plan-uploader]').value
      }));
      setLoading(true);
      try {
        await api(`/api/contents/${item.id}/schedules`, { method: 'POST', body: { plans } });
        toast(adding ? 'Channel upload berhasil ditambahkan.' : 'Jadwal platform berhasil dibuat.');
        await showContentDetail(item.id);
      } catch (error) { toast(error.message, true); }
      finally { setLoading(false); }
    });
  } catch (error) { toast(error.message, true); }
}

async function showEditScheduleForm(item, schedule, schedules = []) {
  try {
    const assignments = await loadAssignments();
    const uploaders = assignments.users.filter(user => ['UPLOADER', 'ASSISTANT_COORDINATOR'].includes(user.role));
    const usedChannels = new Set(schedules.filter(row => row.id !== schedule.id && row.status !== 'CANCELLED').map(row => row.channel_id));
    openModal('Edit Jadwal Platform', `<form id="edit-schedule-form">
      <div class="notice">Channel, petugas, dan waktu dapat diubah selama jadwal belum tayang. Seluruh perubahan dicatat dalam audit.</div>
      <div class="form-grid" style="margin-top:16px">
        <label class="field"><span>Channel upload</span><select name="channelId" required>${state.channels.map(channel => `<option value="${attr(channel.id)}" ${channel.id === schedule.channel_id ? 'selected' : ''} ${usedChannels.has(channel.id) ? 'disabled' : ''}>${escapeHtml(channel.name)}${usedChannels.has(channel.id) ? ' — sudah dijadwalkan' : ''}</option>`).join('')}</select></label>
        <label class="field"><span>Waktu tayang</span><input type="datetime-local" name="scheduledAt" required value="${attr(toLocalDateTime(schedule.scheduled_at))}"></label>
        <label class="field"><span>Petugas upload</span><select name="uploaderId" required><option value="">Pilih petugas</option>${uploaders.map(user => `<option value="${attr(user.id)}" ${user.id === schedule.uploader_id ? 'selected' : ''}>${escapeHtml(user.name)}</option>`).join('')}</select></label>
      </div>
      <div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">Simpan Perubahan</button></div>
    </form>`, item.content_no);
    $('#edit-schedule-form [data-close-modal]').addEventListener('click', () => showContentDetail(item.id));
    $('#edit-schedule-form').addEventListener('submit', async event => {
      event.preventDefault(); setLoading(true);
      try {
        const form = new FormData(event.currentTarget);
        await api(`/api/schedules/${schedule.id}`, { method: 'PATCH', body: {
          channelId: form.get('channelId'), scheduledAt: form.get('scheduledAt'), uploaderId: form.get('uploaderId')
        } });
        toast('Channel, jadwal, dan petugas upload berhasil diperbarui.');
        await showContentDetail(item.id);
      } catch (error) { toast(error.message, true); }
      finally { setLoading(false); }
    });
  } catch (error) { toast(error.message, true); }
}

function showSchedulePublicationForm(item, schedule) {
  openModal('Catat Tayang Platform', `<form id="schedule-publication-form">
    <div class="notice success"><strong>${escapeHtml(schedule.channel_name)}</strong> · ${escapeHtml(item.title)}<br>Status konten menjadi Tayang setelah semua channel selesai.</div>
    <div class="form-grid" style="margin-top:16px"><label class="check full"><input type="checkbox" name="confirmed" required><span>Sudah Tayang</span></label><label class="field full"><span>Tanggal dan jam tayang aktual (waktu perangkat) *</span><input type="datetime-local" name="publishedAt" required value="${attr(toLocalDateTime(new Date().toISOString()))}"></label></div>
    <div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-success">Simpan Konfirmasi</button></div>
  </form>`, item.content_no);
  $('#schedule-publication-form [data-close-modal]').addEventListener('click', closeModal);
  $('#schedule-publication-form').addEventListener('submit', async event => {
    event.preventDefault(); setLoading(true);
    try {
      const form = new FormData(event.currentTarget);
      if (!form.has('confirmed')) throw new Error('Centang Sudah Tayang.');
      const publishedAt = new Date(form.get('publishedAt'));
      if (!Number.isFinite(publishedAt.getTime())) throw new Error('Isi tanggal dan jam aktual tayang.');
      await api(`/api/schedules/${schedule.id}/publish`, { method: 'POST', body: { confirmed: true, publishedAt: publishedAt.toISOString() } });
      toast('Konfirmasi tayang disimpan.');
      await showContentDetail(item.id);
    } catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  });
}

function showDraftForm(item) {
  openModal('Upload Draft', `<form id="draft-form">
    <div class="notice">Berkas akan dicatat sebagai versi baru. Ukuran maksimal 50 MB.</div>
    <label class="field" style="margin-top:16px"><span>Berkas draft *</span><input type="file" name="file" required accept="image/*,video/*,audio/*,.pdf,.zip,.doc,.docx,.ppt,.pptx"></label>
    <label class="field" style="margin-top:14px"><span>Caption versi ini</span><textarea name="caption" maxlength="5000">${escapeHtml(item.caption || '')}</textarea></label>
    <label class="field" style="margin-top:14px"><span>Catatan perubahan</span><textarea name="changeNote" maxlength="1000" placeholder="Apa yang dibuat atau diperbaiki?"></textarea></label>
    <div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">Kirim ke Review</button></div>
  </form>`, item.content_no);
  $('#draft-form [data-close-modal]').addEventListener('click', closeModal);
  $('#draft-form').addEventListener('submit', async event => {
    event.preventDefault(); setLoading(true);
    try {
      await api(`/api/contents/${item.id}/version`, { method: 'POST', body: new FormData(event.currentTarget) });
      toast('Draft berhasil diunggah dan dikirim ke antrean review.');
      await showContentDetail(item.id);
    } catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  });
}

function showPublicationForm(item) {
  openModal('Catat Bukti Tayang', `<form id="publication-form">
    <div class="notice success">Setelah disimpan, konten dikunci sebagai Tayang. Jejak publikasi tetap tersimpan di audit.</div>
    <div class="form-grid" style="margin-top:16px">
      <label class="field"><span>Channel</span><select name="channelId"><option value="">Pilih channel</option>${state.channels.map(channel => `<option value="${attr(channel.id)}">${escapeHtml(channel.name)}</option>`).join('')}</select></label>
      <label class="field"><span>Waktu Tayang</span><input type="datetime-local" name="publishedAt" value="${attr(toLocalDateTime(new Date().toISOString()))}"></label>
      <label class="field full"><span>URL Publikasi</span><input type="url" name="platformUrl" placeholder="https://..."></label>
      <label class="field full"><span>Screenshot / bukti</span><input type="file" name="file" accept="image/*,.pdf"></label>
      <label class="field"><span>Reach</span><input type="number" min="0" name="reach" value="0"></label>
      <label class="field"><span>Impressions</span><input type="number" min="0" name="impressions" value="0"></label>
      <label class="field"><span>Engagement</span><input type="number" min="0" name="engagement" value="0"></label>
      <label class="field"><span>Leads / PSB</span><input type="number" min="0" name="leads" value="0"></label>
      <label class="field full"><span>Catatan metrik</span><textarea name="metricsNotes" maxlength="1000"></textarea></label>
    </div>
    <div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-success">Simpan & Tandai Tayang</button></div>
  </form>`, item.content_no);
  $('#publication-form [data-close-modal]').addEventListener('click', closeModal);
  $('#publication-form').addEventListener('submit', async event => {
    event.preventDefault(); setLoading(true);
    try {
      await api(`/api/contents/${item.id}/publication`, { method: 'POST', body: new FormData(event.currentTarget) });
      toast('Bukti publikasi disimpan. Konten sudah berstatus Tayang.');
      await showContentDetail(item.id);
    } catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  });
}

async function showContentAssetsForm(item) {
  try {
    const data = await api('/api/library?status=ACTIVE&view=picker');
    const detail = await api(`/api/contents/${item.id}`);
    const selected = new Set(detail.assets.map(asset => asset.id));
    openModal('Aset Referensi', `<form id="content-assets-form">
      <p class="muted">Pilih logo, brosur, template, foto, atau materi resmi yang harus digunakan vendor.</p>
      <div class="check-row" style="margin-top:16px">${data.items.map(asset => `<label class="check"><input type="checkbox" name="assetIds" value="${attr(asset.id)}" ${selected.has(asset.id) ? 'checked' : ''}><span><strong>${escapeHtml(asset.title)}</strong><br><small>${escapeHtml(categoryLabel(asset.category))} · ${escapeHtml(asset.code)}</small></span></label>`).join('') || emptyInline('Belum ada aset aktif')}</div>
      <div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">Simpan Referensi</button></div>
    </form>`, item.content_no);
    $('#content-assets-form [data-close-modal]').addEventListener('click', closeModal);
    $('#content-assets-form').addEventListener('submit', async event => {
      event.preventDefault(); setLoading(true);
      try {
        const assetIds = new FormData(event.currentTarget).getAll('assetIds');
        await api(`/api/contents/${item.id}/assets`, { method: 'POST', body: { assetIds } });
        toast('Aset referensi diperbarui.');
        await showContentDetail(item.id);
      } catch (error) { toast(error.message, true); }
      finally { setLoading(false); }
    });
  } catch (error) { toast(error.message, true); }
}

async function showContentRawFootageForm(item) {
  try {
    const [footageData, detail] = await Promise.all([
      api('/api/raw-footage?status=ACTIVE&view=picker'),
      api(`/api/contents/${item.id}`)
    ]);
    const selected = new Set((detail.rawFootage || []).map(footage => footage.id));
    openModal('Pilih Raw Footage', `<form id="content-raw-footage-form">
      <p class="muted">Pilih foto atau video mentah sebagai bahan produksi. Vendor hanya dapat membuka footage yang ditautkan ke tugasnya.</p>
      <div class="check-row" style="margin-top:16px">${footageData.items.map(footage => `<label class="check"><input type="checkbox" name="footageIds" value="${attr(footage.id)}" ${selected.has(footage.id) ? 'checked' : ''}><span><strong>${escapeHtml(footage.title)}</strong><br><small>${escapeHtml(rawFootageCategoryLabel(footage.category))} · ${escapeHtml(footage.code)} · ${escapeHtml(footage.mediaType === 'VIDEO' ? 'Video' : 'Foto')}</small></span></label>`).join('') || emptyInline('Belum ada Raw Footage aktif')}</div>
      <div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">Simpan Raw Footage</button></div>
    </form>`, item.content_no);
    $('#content-raw-footage-form [data-close-modal]').addEventListener('click', closeModal);
    $('#content-raw-footage-form').addEventListener('submit', async event => {
      event.preventDefault(); setLoading(true);
      try {
        const footageIds = new FormData(event.currentTarget).getAll('footageIds');
        await api(`/api/contents/${item.id}/raw-footage`, { method: 'POST', body: { footageIds } });
        toast('Raw Footage untuk produksi diperbarui.');
        await showContentDetail(item.id);
      } catch (error) { toast(error.message, true); }
      finally { setLoading(false); }
    });
  } catch (error) { toast(error.message, true); }
}

function showPromoteForm(item) {
  openModal('Jadikan Aset Resmi', `<form id="promote-form">
    <div class="notice success">Versi draft yang disetujui akan disalin ke Media Library sebagai aset resmi baru.</div>
    <div class="form-grid" style="margin-top:16px">
      <label class="field"><span>Nama aset</span><input name="title" maxlength="200" value="${attr(item.title)}"></label>
      <label class="field"><span>Kategori</span><select name="category">${categoryOptions('CAMPAIGN')}</select></label>
      <label class="field full"><span>Deskripsi</span><textarea name="description" maxlength="1000"></textarea></label>
    </div>
    <div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">Tambahkan ke Library</button></div>
  </form>`, item.content_no);
  $('#promote-form [data-close-modal]').addEventListener('click', closeModal);
  $('#promote-form').addEventListener('submit', async event => {
    event.preventDefault(); setLoading(true);
    try {
      const form = new FormData(event.currentTarget);
      await api(`/api/contents/${item.id}/promote-to-library`, { method: 'POST', body: Object.fromEntries(form.entries()) });
      closeModal(); toast('Draft disetujui sudah ditambahkan sebagai aset resmi.');
    } catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  });
}

async function renderRawFootage() {
  const data = await api('/api/raw-footage');
  page.innerHTML = `<div class="page-head"><div><h2>Raw Footage</h2><p>Penyimpanan foto dan video mentah untuk bahan produksi. Terpisah dari Media Library yang berisi aset final.</p></div>
    ${has('footage.manage') || has('footage.upload') ? '<button id="raw-footage-create" class="btn btn-primary">＋ Tambah Footage</button>' : ''}</div>
    <form id="raw-footage-filter" class="card toolbar">
      <label class="field search-field"><span>Cari footage</span><input name="q" placeholder="Judul, kode, lokasi, atau tag"></label>
      <label class="field"><span>Jenis</span><select name="mediaType"><option value="">Foto & video</option>${optionsHtml([['VIDEO','Video'],['PHOTO','Foto']])}</select></label>
      <label class="field"><span>Kategori</span><select name="category"><option value="">Semua kategori</option>${rawFootageCategoryOptions()}</select></label>
      <label class="field"><span>Brand</span><select name="brandId"><option value="">Semua brand</option>${brandOptions()}</select></label>
      ${state.user.role !== 'VENDOR' ? `<label class="field"><span>Status</span><select name="status"><option value="">Semua status</option>${optionsHtml([['ACTIVE','Aktif'],['ARCHIVED','Arsip']])}</select></label>` : ''}
      <button class="btn btn-ghost" type="submit">Terapkan</button>
    </form>
    <section id="raw-footage-results" class="asset-grid raw-footage-grid">${rawFootageCards(data.items)}</section>
    <nav id="raw-footage-pagination" class="gallery-pagination" aria-label="Halaman Raw Footage">${galleryPagination(data.pagination)}</nav>`;
  $('#raw-footage-create')?.addEventListener('click', showRawFootageForm);
  bindGallery({
    endpoint: '/api/raw-footage', filter: $('#raw-footage-filter'), grid: $('#raw-footage-results'),
    navigation: $('#raw-footage-pagination'), cards: rawFootageCards, bindCards: bindRawFootageOpeners
  });
}

function rawFootagePreview(footage) {
  const video = footage.mediaType === 'VIDEO';
  return `<span class="asset-thumbnail-fallback" aria-hidden="true">${video ? '▷' : '▧'}</span>
    ${galleryImage(footage.thumbnailUrl)}
    ${video ? '<span class="asset-thumbnail-play" aria-hidden="true">▶</span>' : ''}`;
}

function rawFootageCards(items) {
  if (!items.length) return `<div class="card" style="grid-column:1/-1">${emptyState('Raw Footage masih kosong', 'Tambahkan foto atau video mentah pertama sebagai bahan produksi.')}</div>`;
  return items.map(footage => `<article class="card asset-card raw-footage-card" data-raw-footage-id="${attr(footage.id)}">
    <div class="asset-preview asset-thumbnail raw-footage-preview">${rawFootagePreview(footage)}<span class="raw-footage-type">${escapeHtml(footage.mediaType === 'VIDEO' ? 'Video' : 'Foto')}</span></div>
    <div class="card-body"><div class="actions">${statusHtml(footage.status)}${footage.brand_code ? `<span class="brand-chip" style="background:${brandColor(footage.brand_code)}">${escapeHtml(footage.brand_code)}</span>` : ''}</div>
      <h3>${escapeHtml(footage.title)}</h3><p>${escapeHtml(footage.description || rawFootageCategoryLabel(footage.category))}</p>
      <div class="raw-footage-tags">${(footage.tags || []).slice(0, 3).map(tag => `<span class="tag">${escapeHtml(tag)}</span>`).join('')}</div>
      <div class="asset-meta"><span>${escapeHtml(footage.code)} · ${escapeHtml(rawFootageCategoryLabel(footage.category))}</span><span>${fileSize(footage.file_size)}</span></div>
    </div></article>`).join('');
}

function bindRawFootageOpeners(root) {
  root.querySelectorAll('[data-raw-footage-id]').forEach(element => element.addEventListener('click', () => showRawFootageDetail(element.dataset.rawFootageId)));
}

async function showRawFootageDetail(id) {
  setLoading(true);
  try {
    const { item } = await api(`/api/raw-footage/${id}`);
    openModal('Detail Raw Footage', `<section class="card detail-hero">
      <div class="actions">${statusHtml(item.status)}${item.brand_code ? `<span class="brand-chip" style="background:${brandColor(item.brand_code)}">${escapeHtml(item.brand_code)}</span>` : ''}</div>
      <h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.code)} · ${escapeHtml(rawFootageCategoryLabel(item.category))}</p>
    </section>
    <div class="raw-footage-detail-preview">${String(item.mime_type).startsWith('image/') ? `<img src="${attr(item.fileUrl)}" alt="${attr(item.title)}">` : `<video src="${attr(item.fileUrl)}" controls playsinline preload="none"></video>`}</div>
    <div class="actions" style="margin:16px 0">
      ${mediaPreviewButton(item)}<a class="btn btn-primary" href="${attr(item.fileUrl)}?download=1">↓ Unduh File Asli</a>
      ${has('footage.manage') || (has('footage.upload') && item.uploaded_by === state.user.id) ? '<button class="btn btn-ghost" data-raw-footage-action="edit">Edit Metadata</button>' : ''}
      ${has('footage.manage') && item.status === 'ACTIVE' ? '<button class="btn btn-ghost" data-raw-footage-status="ARCHIVED">Arsipkan</button>' : ''}
      ${has('footage.manage') && item.status === 'ARCHIVED' ? '<button class="btn btn-success" data-raw-footage-status="ACTIVE">Aktifkan</button>' : ''}
      ${state.user.role === 'SUPER_ADMIN' ? '<button class="btn btn-danger" data-raw-footage-action="delete">Hapus Permanen</button>' : ''}
    </div>
    <section class="card detail-section"><h3>Informasi Footage</h3><dl class="detail-list">
      ${detailItem('Jenis', item.mediaType === 'VIDEO' ? 'Video' : 'Foto')}${detailItem('Kategori', rawFootageCategoryLabel(item.category))}
      ${detailItem('Brand', item.brand_name || 'Umum')}${detailItem('Tanggal pengambilan', dateOnly(item.captured_at))}
      ${detailItem('Lokasi', item.location)}${detailItem('Pengunggah', item.uploaded_by_name)}
      ${detailItem('Nama file', item.original_name)}${detailItem('Ukuran', fileSize(item.file_size))}
    </dl><h3 style="margin-top:18px">Deskripsi</h3><p class="rich-text muted">${escapeHtml(item.description || 'Tidak ada deskripsi.')}</p>
    <div class="raw-footage-tags" style="margin-top:12px">${(item.tags || []).map(tag => `<span class="tag">${escapeHtml(tag)}</span>`).join('') || '<span class="muted">Belum ada tag.</span>'}</div></section>`, item.code);
    bindMediaPreviewers($('#modal-body'));
    $('[data-raw-footage-action="edit"]')?.addEventListener('click', () => showRawFootageMetadataForm(item));
    $('[data-raw-footage-status]')?.addEventListener('click', () => updateRawFootageStatus(item.id, $('[data-raw-footage-status]').dataset.rawFootageStatus));
    $('[data-raw-footage-action="delete"]')?.addEventListener('click', () => deleteRawFootage(item));
  } catch (error) { toast(error.message, true); }
  finally { setLoading(false); }
}

function showRawFootageForm() {
  openModal('Tambah Raw Footage', `<form id="raw-footage-form"><div class="form-grid">
    <label class="field full"><span>Judul footage *</span><input name="title" maxlength="200" required placeholder="Contoh: Aktivitas teknisi pemasangan ODP"></label>
    <label class="field"><span>Kategori *</span><select name="category" required>${rawFootageCategoryOptions('VIDEO_RAW')}</select></label>
    <label class="field"><span>Brand</span><select name="brandId"><option value="">Umum / semua brand</option>${brandOptions()}</select></label>
    <label class="field"><span>Tanggal pengambilan</span><input type="date" name="capturedAt"></label>
    <label class="field"><span>Lokasi</span><input name="location" maxlength="200" placeholder="Contoh: POP Pringsewu"></label>
    <label class="field full"><span>Tag</span><input name="tags" maxlength="500" placeholder="teknisi, odp, instalasi (pisahkan dengan koma)"></label>
    <label class="field full"><span>Deskripsi</span><textarea name="description" maxlength="2000"></textarea></label>
    <label class="field full"><span>File foto atau video *</span><input type="file" name="file" accept="image/*,video/*" required><small>File disimpan sebagai bahan mentah dan tidak masuk ke Media Library.</small></label>
  </div><div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">Simpan Footage</button></div></form>`, 'Raw Footage');
  $('#raw-footage-form [data-close-modal]').addEventListener('click', closeModal);
  $('#raw-footage-form').addEventListener('submit', async event => {
    event.preventDefault(); setLoading(true);
    try {
      await api('/api/raw-footage', { method: 'POST', body: new FormData(event.currentTarget) });
      closeModal(); toast('Raw Footage berhasil ditambahkan.'); await renderRawFootage();
    } catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  });
}

function showRawFootageMetadataForm(item) {
  openModal('Edit Raw Footage', `<form id="raw-footage-meta-form"><div class="form-grid">
    <label class="field full"><span>Judul footage *</span><input name="title" maxlength="200" required value="${attr(item.title)}"></label>
    <label class="field"><span>Kategori</span><select name="category">${rawFootageCategoryOptions(item.category)}</select></label>
    <label class="field"><span>Brand</span><select name="brandId"><option value="">Umum</option>${brandOptions(item.brand_id)}</select></label>
    <label class="field"><span>Tanggal pengambilan</span><input type="date" name="capturedAt" value="${attr(item.captured_at)}"></label>
    <label class="field"><span>Lokasi</span><input name="location" maxlength="200" value="${attr(item.location)}"></label>
    <label class="field full"><span>Tag</span><input name="tags" maxlength="500" value="${attr((item.tags || []).join(', '))}"></label>
    <label class="field full"><span>Deskripsi</span><textarea name="description" maxlength="2000">${escapeHtml(item.description || '')}</textarea></label>
  </div><div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">Simpan</button></div></form>`, item.code);
  $('#raw-footage-meta-form [data-close-modal]').addEventListener('click', closeModal);
  $('#raw-footage-meta-form').addEventListener('submit', async event => {
    event.preventDefault(); setLoading(true);
    try {
      await api(`/api/raw-footage/${item.id}`, { method: 'PATCH', body: Object.fromEntries(new FormData(event.currentTarget).entries()) });
      toast('Metadata Raw Footage diperbarui.'); await showRawFootageDetail(item.id);
    } catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  });
}

async function updateRawFootageStatus(id, status) {
  setLoading(true);
  try { await api(`/api/raw-footage/${id}`, { method: 'PATCH', body: { status } }); toast('Status Raw Footage diperbarui.'); await showRawFootageDetail(id); }
  catch (error) { toast(error.message, true); }
  finally { setLoading(false); }
}

async function deleteRawFootage(item) {
  if (!confirm(`Hapus permanen ${item.code}? File mentah dan kaitannya ke seluruh konten tidak dapat dipulihkan.`)) return;
  setLoading(true);
  try { await api(`/api/raw-footage/${item.id}`, { method: 'DELETE' }); closeModal(); toast('Raw Footage dihapus permanen.'); await renderRawFootage(); }
  catch (error) { toast(error.message, true); }
  finally { setLoading(false); }
}

async function renderLibrary() {
  const data = await api('/api/library');
  page.innerHTML = `<div class="page-head"><div><h2>Media Library</h2><p>Sumber resmi untuk seluruh pengguna, termasuk vendor. Aset kedaluwarsa tetap terlihat tetapi dikunci.</p></div>
    ${has('library.manage') ? '<button id="asset-create" class="btn btn-primary">＋ Tambah Aset</button>' : ''}</div>
    <form id="library-filter" class="card toolbar">
      <label class="field search-field"><span>Cari aset</span><input name="q" placeholder="Nama, kode, atau deskripsi"></label>
      <label class="field"><span>Kategori</span><select name="category"><option value="">Semua kategori</option>${categoryOptions()}</select></label>
      <label class="field"><span>Brand</span><select name="brandId"><option value="">Semua brand</option>${brandOptions()}</select></label>
      <label class="field"><span>Status</span><select name="status"><option value="">Semua status</option>${optionsHtml([['ACTIVE','Aktif'],['EXPIRED','Kedaluwarsa'],['ARCHIVED','Arsip']])}</select></label>
      <button class="btn btn-ghost" type="submit">Terapkan</button>
    </form>
    <section id="asset-results" class="asset-grid">${assetCards(data.items)}</section>
    <nav id="library-pagination" class="gallery-pagination" aria-label="Halaman Media Library">${galleryPagination(data.pagination)}</nav>`;
  $('#asset-create')?.addEventListener('click', showAssetForm);
  bindGallery({
    endpoint: '/api/library', filter: $('#library-filter'), grid: $('#asset-results'),
    navigation: $('#library-pagination'), cards: assetCards, bindCards: bindAssetOpeners
  });
}

function galleryPagination({ page: current, hasNext } = { page: 1, hasNext: false }) {
  return `<button type="button" class="btn btn-ghost btn-small" data-gallery-page="${current - 1}" ${current <= 1 ? 'disabled' : ''}>‹ Sebelumnya</button>
    <span aria-live="polite">Halaman ${number(current)}</span>
    <button type="button" class="btn btn-ghost btn-small" data-gallery-page="${current + 1}" ${hasNext ? '' : 'disabled'}>Berikutnya ›</button>`;
}

function galleryImage(url) {
  return url ? `<img data-gallery-thumbnail src="${attr(url)}" alt="" loading="lazy" decoding="async">` : '';
}

function bindGallery({ endpoint, filter, grid, navigation, cards, bindCards }) {
  let appliedFilters = new URLSearchParams();
  let loading = false;
  const bind = () => {
    bindCards(grid);
    grid.querySelectorAll('[data-gallery-thumbnail]').forEach(image => {
      const reveal = () => image.closest('.asset-thumbnail')?.classList.add('thumbnail-ready');
      image.addEventListener('load', reveal, { once: true });
      if (image.complete && image.naturalWidth) reveal();
    });
  };
  async function load(targetPage, filters = appliedFilters) {
    if (loading) return;
    loading = true;
    grid.setAttribute('aria-busy', 'true');
    try {
      const query = new URLSearchParams(filters);
      query.set('page', String(targetPage));
      const result = await api(`${endpoint}?${query}`);
      if (!grid.isConnected) return;
      appliedFilters = filters;
      grid.innerHTML = cards(result.items);
      navigation.innerHTML = galleryPagination(result.pagination);
      bind();
      grid.scrollIntoView({ block: 'nearest' });
    } catch (error) {
      if (grid.isConnected) toast(error.message, true);
    } finally {
      grid.removeAttribute('aria-busy');
      loading = false;
    }
  }
  filter.addEventListener('submit', event => {
    event.preventDefault();
    const filters = new URLSearchParams();
    for (const [key, value] of new FormData(filter)) if (value) filters.set(key, value);
    load(1, filters);
  });
  navigation.addEventListener('click', event => {
    const button = event.target.closest('[data-gallery-page]');
    if (button && !button.disabled) load(Number(button.dataset.galleryPage));
  });
  bind();
}

function assetCards(items) {
  if (!items.length) return `<div class="card" style="grid-column:1/-1">${emptyState('Media Library masih kosong', 'Tambahkan logo, brosur, template, foto, atau materi kampanye pertama.')}</div>`;
  return items.map(asset => `<article class="card asset-card" data-asset-id="${attr(asset.id)}">
    ${assetThumbnail(asset)}<div class="card-body">
      <div class="actions"><span class="status ${statusClass(asset.status)}">${escapeHtml(assetStatusLabel(asset.status))}</span>${asset.brand_code ? `<span class="brand-chip" style="background:${brandColor(asset.brand_code)}">${escapeHtml(asset.brand_code)}</span>` : ''}</div>
      <h3>${escapeHtml(asset.title)}</h3><p>${escapeHtml(asset.description || categoryLabel(asset.category))}</p>
      <div class="asset-meta"><span>${escapeHtml(asset.code)} · v${asset.version_number || '-'}</span><span>${fileSize(asset.file_size)}</span></div>
    </div></article>`).join('');
}

function bindAssetOpeners(root) {
  root.querySelectorAll('[data-asset-id]').forEach(element => element.addEventListener('click', event => {
    if (event.target.closest('[data-media-preview]')) return;
    showAssetDetail(element.dataset.assetId);
  }));
  bindMediaPreviewers(root);
}

async function showAssetDetail(id) {
  setLoading(true);
  try {
    const data = await api(`/api/library/${id}`);
    const asset = data.item;
    openModal('Detail Aset', `<section class="card detail-hero">
      <div class="actions">${statusHtml(asset.status)}${asset.brand_code ? `<span class="brand-chip" style="background:${brandColor(asset.brand_code)}">${escapeHtml(asset.brand_code)}</span>` : ''}</div>
      <h3>${escapeHtml(asset.title)}</h3><p>${escapeHtml(asset.code)} · ${escapeHtml(categoryLabel(asset.category))}</p>
    </section>
    <div class="actions" style="margin:16px 0">
      ${asset.canDownload ? `<a class="btn btn-primary" href="${attr(asset.fileUrl)}?download=1">↓ Unduh File Utama</a>${asset.coverFileUrl ? `<a class="btn btn-soft" href="${attr(asset.coverFileUrl)}?download=1">↓ Unduh Cover</a>` : ''}` : '<span class="notice warn">Aset dikunci karena kedaluwarsa/diarsipkan.</span>'}
      ${has('library.manage') ? '<button class="btn btn-ghost" data-asset-action="version">Upload Versi Baru</button><button class="btn btn-ghost" data-asset-action="edit">Edit Metadata</button>' : ''}
      ${has('library.manage') ? `<button class="btn btn-ghost" data-asset-action="cover">${asset.coverFileUrl ? 'Ganti Cover' : 'Tambah Cover'}</button>` : ''}
      ${has('library.manage') && asset.status !== 'ACTIVE' ? '<button class="btn btn-success" data-asset-status="ACTIVE">Aktifkan</button>' : ''}
      ${has('library.manage') && asset.status === 'ACTIVE' ? '<button class="btn btn-danger" data-asset-status="EXPIRED">Tandai Kedaluwarsa</button>' : ''}
      ${has('library.manage') && asset.status !== 'ARCHIVED' ? '<button class="btn btn-ghost" data-asset-status="ARCHIVED">Arsipkan</button>' : ''}
      ${state.user.role === 'SUPER_ADMIN' ? '<button class="btn btn-danger" data-asset-action="delete">Hapus Permanen</button>' : ''}
    </div>
    ${asset.coverFileUrl ? `<section class="card detail-section" style="margin-bottom:16px"><div class="card-head"><div><span class="eyebrow">Pendamping publikasi</span><h3>Cover Media Sosial</h3></div><span class="tag">${escapeHtml(asset.cover_original_name || 'Cover')}</span></div><img class="asset-cover-preview" src="${attr(asset.coverFileUrl)}" alt="Cover media sosial ${attr(asset.title)}"></section>` : ''}
    <div class="grid-2"><section class="card detail-section"><h3>Informasi</h3><dl class="detail-list">
      ${detailItem('Kategori', categoryLabel(asset.category))}${detailItem('Brand', asset.brand_name)}
      ${detailItem('Berlaku mulai', dateOnly(asset.effective_from))}${detailItem('Kedaluwarsa', dateOnly(asset.expires_at))}
      ${detailItem('Pemilik', asset.owner_name)}${detailItem('Checksum', asset.checksum ? asset.checksum.slice(0, 14) + '…' : '-')}
    </dl><h3 style="margin-top:18px">Deskripsi</h3><p class="rich-text muted">${escapeHtml(asset.description || 'Tidak ada deskripsi.')}</p></section>
    <section class="card detail-section"><h3>Riwayat Versi</h3>${data.versions.length ? `<div class="timeline">${data.versions.map(version => `<div class="timeline-item"><strong>Versi ${version.version_number} · ${escapeHtml(version.original_name)}</strong><p>${escapeHtml(version.uploaded_by_name)} · ${dateTime(version.created_at)} · ${fileSize(version.file_size)}${version.fileUrl ? `<br><a href="${attr(version.fileUrl)}" target="_blank" rel="noopener">Buka file utama</a>` : ''}${version.coverFileUrl ? ` · <a href="${attr(version.coverFileUrl)}" target="_blank" rel="noopener">Buka cover</a>` : ''}</p></div>`).join('')}</div>` : emptyInline('Belum ada versi')}</section></div>`, asset.code);
    $('[data-asset-action="version"]')?.addEventListener('click', () => showAssetVersionForm(asset));
    $('[data-asset-action="edit"]')?.addEventListener('click', () => showAssetMetadataForm(asset));
    $('[data-asset-action="cover"]')?.addEventListener('click', () => showAssetCoverForm(asset));
    $('[data-asset-action="delete"]')?.addEventListener('click', () => deleteMediaAsset(asset));
    document.querySelectorAll('[data-asset-status]').forEach(button => button.addEventListener('click', () => updateAssetStatus(asset.id, button.dataset.assetStatus)));
  } catch (error) { toast(error.message, true); }
  finally { setLoading(false); }
}

function showAssetForm() {
  openModal('Tambah Aset Media', `<form id="asset-form">
    <div class="form-grid">
      <label class="field full"><span>Nama aset *</span><input name="title" maxlength="200" required placeholder="Contoh: Logo AINET Horizontal"></label>
      <label class="field"><span>Kategori *</span><select name="category" required>${categoryOptions('BRAND_CENTER')}</select></label>
      <label class="field"><span>Brand</span><select name="brandId"><option value="">Umum / semua brand</option>${brandOptions()}</select></label>
      <label class="field"><span>Berlaku mulai</span><input type="date" name="effectiveFrom"></label>
      <label class="field"><span>Tanggal kedaluwarsa</span><input type="date" name="expiresAt"></label>
      <label class="field full"><span>Deskripsi / cara penggunaan</span><textarea name="description" maxlength="2000"></textarea></label>
      <label class="field full"><span>Berkas *</span><input type="file" name="file" required></label>
      <label class="field full"><span>Cover Media Sosial (opsional)</span><input type="file" name="coverFile" accept="image/jpeg,image/png,image/webp"><small>JPG, PNG, atau WebP · disarankan 1080 × 1920 · maksimal 5 MB.</small></label>
      <label class="field full"><span>Catatan versi</span><textarea name="notes" maxlength="1000" placeholder="Versi awal, format warna, atau catatan produksi"></textarea></label>
    </div>
    <div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">Simpan Aset</button></div>
  </form>`, 'Media Library');
  $('#asset-form [data-close-modal]').addEventListener('click', closeModal);
  $('#asset-form').addEventListener('submit', async event => {
    event.preventDefault(); setLoading(true);
    try {
      await api('/api/library', { method: 'POST', body: new FormData(event.currentTarget) });
      closeModal(); toast('Aset baru tersedia untuk seluruh pengguna.'); await renderLibrary();
    } catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  });
}

function showAssetVersionForm(asset) {
  openModal('Upload Versi Baru', `<form id="asset-version-form"><div class="notice">Versi baru langsung menjadi versi aktif. Versi lama tetap tersimpan dalam riwayat.</div>
    <label class="field" style="margin-top:16px"><span>Berkas *</span><input type="file" name="file" required></label>
    <label class="field" style="margin-top:14px"><span>Cover Media Sosial (opsional)</span><input type="file" name="coverFile" accept="image/jpeg,image/png,image/webp"><small>Cover berlaku untuk versi baru ini.</small></label>
    <label class="field" style="margin-top:14px"><span>Catatan versi</span><textarea name="notes" maxlength="1000"></textarea></label>
    <div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">Upload Versi</button></div></form>`, asset.code);
  $('#asset-version-form [data-close-modal]').addEventListener('click', closeModal);
  $('#asset-version-form').addEventListener('submit', async event => {
    event.preventDefault(); setLoading(true);
    try {
      await api(`/api/library/${asset.id}/version`, { method: 'POST', body: new FormData(event.currentTarget) });
      toast('Versi aktif diperbarui.'); await showAssetDetail(asset.id);
    } catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  });
}

function showAssetCoverForm(asset) {
  openModal(asset.coverFileUrl ? 'Ganti Cover Media Sosial' : 'Tambah Cover Media Sosial', `<form id="asset-cover-form"><div class="notice">Cover adalah file pendamping untuk publikasi Instagram/TikTok dan tidak mengganti file utama.</div>
    <label class="field" style="margin-top:16px"><span>Gambar cover *</span><input type="file" name="coverFile" required accept="image/jpeg,image/png,image/webp"><small>Disarankan 1080 × 1920 (9:16) · maksimal 5 MB.</small></label>
    <div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">Simpan Cover</button></div></form>`, asset.code);
  $('#asset-cover-form [data-close-modal]').addEventListener('click', closeModal);
  $('#asset-cover-form').addEventListener('submit', async event => {
    event.preventDefault(); setLoading(true);
    try {
      await api(`/api/library/${asset.id}/cover`, { method: 'POST', body: new FormData(event.currentTarget) });
      toast('Cover media sosial diperbarui.'); await showAssetDetail(asset.id);
    } catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  });
}

function showAssetMetadataForm(asset) {
  openModal('Edit Metadata Aset', `<form id="asset-meta-form"><div class="form-grid">
    <label class="field full"><span>Nama aset *</span><input name="title" required maxlength="200" value="${attr(asset.title)}"></label>
    <label class="field"><span>Kategori</span><select name="category">${categoryOptions(asset.category)}</select></label>
    <label class="field"><span>Brand</span><select name="brandId"><option value="">Umum</option>${brandOptions(asset.brand_id)}</select></label>
    <label class="field"><span>Berlaku mulai</span><input type="date" name="effectiveFrom" value="${attr(asset.effective_from)}"></label>
    <label class="field"><span>Kedaluwarsa</span><input type="date" name="expiresAt" value="${attr(asset.expires_at)}"></label>
    <label class="field full"><span>Deskripsi</span><textarea name="description" maxlength="2000">${escapeHtml(asset.description || '')}</textarea></label>
    </div><div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">Simpan</button></div></form>`, asset.code);
  $('#asset-meta-form [data-close-modal]').addEventListener('click', closeModal);
  $('#asset-meta-form').addEventListener('submit', async event => {
    event.preventDefault(); setLoading(true);
    try {
      await api(`/api/library/${asset.id}`, { method: 'PATCH', body: Object.fromEntries(new FormData(event.currentTarget).entries()) });
      toast('Metadata aset diperbarui.'); await showAssetDetail(asset.id);
    } catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  });
}

async function updateAssetStatus(id, status) {
  setLoading(true);
  try { await api(`/api/library/${id}`, { method: 'PATCH', body: { status } }); toast('Status aset diperbarui.'); await showAssetDetail(id); }
  catch (error) { toast(error.message, true); }
  finally { setLoading(false); }
}

async function deleteMediaAsset(asset) {
  if (!confirm(`Hapus permanen ${asset.code} · ${asset.title}? Seluruh versi file Media Library akan dihapus dan tidak dapat dipulihkan. Konten sumber tetap tersimpan.`)) return;
  setLoading(true);
  try {
    await api(`/api/library/${asset.id}`, { method: 'DELETE' });
    closeModal(); toast('Aset Media Library dihapus permanen.'); await renderLibrary();
  } catch (error) { toast(error.message, true); }
  finally { setLoading(false); }
}

async function renderVendors() {
  const data = await api('/api/vendors');
  page.innerHTML = `<div class="page-head"><div><h2>${state.user.role === 'MANAGEMENT' ? 'Kinerja Vendor' : 'Vendor'}</h2><p>Daftar mitra produksi, SLA, output, dan keterlambatan.</p></div>${has('vendor.manage') ? '<button id="vendor-create" class="btn btn-primary">＋ Tambah Vendor</button>' : ''}</div>
    <section class="card"><div class="table-wrap"><table><thead><tr><th>Vendor</th><th>Kontak</th><th>SLA</th><th>Ditugaskan</th><th>Tayang</th><th>Terlambat</th><th>Status</th></tr></thead><tbody>
      ${data.items.map(vendor => `<tr ${has('vendor.manage') ? `data-vendor-id="${attr(vendor.id)}"` : ''}><td><span class="cell-title">${escapeHtml(vendor.name)}</span><span class="cell-meta">${escapeHtml(vendor.notes || '')}</span></td><td>${escapeHtml(vendor.contact_name || '-')}<span class="cell-meta">${escapeHtml(vendor.email || vendor.phone || '')}</span></td><td>${vendor.sla_days} hari</td><td>${number(vendor.content_count)}</td><td>${number(vendor.published_count)}</td><td>${number(vendor.overdue_count)}</td><td>${statusHtml(vendor.status)}</td></tr>`).join('') || `<tr><td colspan="7">${emptyInline('Belum ada vendor')}</td></tr>`}
    </tbody></table></div></section>`;
  $('#vendor-create')?.addEventListener('click', () => showVendorForm());
  page.querySelectorAll('[data-vendor-id]').forEach(row => row.addEventListener('click', () => showVendorForm(data.items.find(v => v.id === row.dataset.vendorId))));
}

function showVendorForm(vendor = null) {
  openModal(vendor ? 'Edit Vendor' : 'Tambah Vendor', `<form id="vendor-form"><div class="form-grid">
    <label class="field full"><span>Nama vendor *</span><input name="name" required maxlength="200" value="${attr(vendor?.name)}"></label>
    <label class="field"><span>Nama kontak</span><input name="contactName" maxlength="150" value="${attr(vendor?.contact_name)}"></label>
    <label class="field"><span>Email</span><input type="email" name="email" maxlength="200" value="${attr(vendor?.email)}"></label>
    <label class="field"><span>Telepon</span><input name="phone" maxlength="50" value="${attr(vendor?.phone)}"></label>
    <label class="field"><span>SLA produksi (hari)</span><input type="number" min="1" max="60" name="slaDays" value="${attr(vendor?.sla_days || 3)}"></label>
    ${vendor ? `<label class="field"><span>Status</span><select name="status">${optionsHtml([['ACTIVE','Aktif'],['INACTIVE','Nonaktif']], vendor.status)}</select></label>` : ''}
    <label class="field full"><span>Catatan</span><textarea name="notes" maxlength="2000">${escapeHtml(vendor?.notes || '')}</textarea></label>
    </div><div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">Simpan Vendor</button></div></form>`, 'Mitra produksi');
  $('#vendor-form [data-close-modal]').addEventListener('click', closeModal);
  $('#vendor-form').addEventListener('submit', async event => {
    event.preventDefault(); setLoading(true);
    try {
      await api(vendor ? `/api/vendors/${vendor.id}` : '/api/vendors', { method: vendor ? 'PATCH' : 'POST', body: Object.fromEntries(new FormData(event.currentTarget).entries()) });
      closeModal(); state.assignments = null; toast('Data vendor disimpan.'); await renderVendors();
    } catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  });
}

async function renderReports() {
  const now = new Date();
  const from = `${now.getFullYear()}-01-01`;
  const to = dateInput(now);
  const data = await api(`/api/reports/summary?from=${from}&to=${to}`);
  renderReportData(data);
}

function renderReportData(data) {
  const maxStatus = Math.max(1, ...data.byStatus.map(item => item.count));
  page.innerHTML = `<div class="page-head"><div><h2>Laporan & Performa</h2><p>Output konten internal dan vendor, ketepatan waktu, engagement, leads, serta efisiensi biaya.</p></div></div>
    <form id="report-filter" class="card toolbar"><label class="field"><span>Dari</span><input type="date" name="from" value="${attr(data.from)}"></label><label class="field"><span>Sampai</span><input type="date" name="to" value="${attr(data.to)}"></label><button class="btn btn-primary" type="submit">Terapkan</button></form>
    <div class="grid-4">
      ${reportMetric('Total Reach', number(data.metrics.reach), '↗')}${reportMetric('Engagement', number(data.metrics.engagement), '◎', 'orange')}
      ${reportMetric('Leads / PSB', number(data.metrics.leads), '◆', 'green')}${reportMetric('Biaya per Lead', rupiah(data.metrics.costPerLead), 'Rp', 'purple')}
    </div>
    <div class="grid-2" style="margin-top:16px">
      <section class="card"><div class="card-head"><h3>Output per Status</h3></div><div class="card-body bar-chart">${data.byStatus.map(item => `<div class="bar-row"><span>${escapeHtml(item.label)}</span><div class="bar-track"><div class="bar-fill" style="width:${Math.max(3, item.count * 100 / maxStatus)}%"></div></div><strong>${number(item.count)}</strong></div>`).join('') || emptyInline('Belum ada data')}</div></section>
      <section class="card"><div class="card-head"><h3>Output per Brand</h3></div><div class="card-body">${data.byBrand.map(brand => `<div class="calendar-row" style="grid-template-columns:70px 1fr auto"><span class="brand-chip" style="background:${safeColor(brand.color)}">${escapeHtml(brand.code)}</span><div><strong>${escapeHtml(brand.name)}</strong><span class="cell-meta">${number(brand.published)} sudah tayang</span></div><strong>${number(brand.count)}</strong></div>`).join('')}</div></section>
    </div>
    <section class="card" style="margin-top:16px"><div class="card-head"><h3>Metode Produksi</h3></div><div class="card-body">${(data.byProductionMode || []).map(method => `<div class="calendar-row" style="grid-template-columns:1fr auto"><div><strong>${escapeHtml(method.label)}</strong><span class="cell-meta">${number(method.published)} sudah tayang</span></div><strong>${number(method.count)} konten</strong></div>`).join('') || emptyInline('Belum ada data produksi')}</div></section>
    <section class="card" style="margin-top:16px"><div class="card-head"><h3>SLA & Kinerja Vendor</h3></div><div class="table-wrap"><table><thead><tr><th>Vendor</th><th>Ditugaskan</th><th>Tayang</th><th>Tepat Waktu</th><th>Revisi Aktif</th><th>Siklus Rata-rata</th></tr></thead><tbody>
      ${data.vendors.map(vendor => `<tr><td><span class="cell-title">${escapeHtml(vendor.name)}</span></td><td>${number(vendor.assigned)}</td><td>${number(vendor.published)}</td><td>${vendor.on_time_percent}%</td><td>${number(vendor.revisions)}</td><td>${vendor.avg_cycle_days || 0} hari</td></tr>`).join('') || `<tr><td colspan="6">${emptyInline('Belum ada data vendor')}</td></tr>`}
    </tbody></table></div></section>`;
  $('#report-filter').addEventListener('submit', async event => {
    event.preventDefault(); setLoading(true);
    try {
      const form = new FormData(event.currentTarget);
      renderReportData(await api(`/api/reports/summary?from=${encodeURIComponent(form.get('from'))}&to=${encodeURIComponent(form.get('to'))}`));
    } catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  });
}

function reportMetric(label, value, icon, tone = '') {
  return `<article class="card metric ${tone}"><div class="metric-icon">${icon}</div><span>${label}</span><strong>${value}</strong></article>`;
}

async function renderUsers() {
  const [data, vendors] = await Promise.all([api('/api/users'), api('/api/vendors')]);
  const ssoEnabled = Boolean(state.config.auth?.oidcEnabled);
  page.innerHTML = `<div class="page-head"><div><h2>Pengguna & Akses</h2><p>${ssoEnabled ? 'Pengguna internal memakai AXINDO ID. Login Personal tersedia untuk Super Admin dan Vendor; setiap akun Vendor wajib dipasangkan ke data vendor.' : 'Role menjadi dasar menu dan hak akses. Vendor hanya dapat melihat tugas dari perusahaannya.'}</p></div><button id="user-create" class="btn btn-primary">＋ ${ssoEnabled ? 'Tambah Login Personal' : 'Tambah Pengguna'}</button></div>
    <section class="card"><div class="table-wrap"><table><thead><tr><th>Pengguna</th><th>Sumber</th><th>Role</th><th>Vendor</th><th>Login Terakhir</th><th>Status</th></tr></thead><tbody>
      ${data.items.map(user => `<tr data-user-id="${attr(user.id)}"><td><span class="cell-title">${escapeHtml(user.name)}</span><span class="cell-meta">${escapeHtml(user.email || '@' + user.username)}${user.must_change_password && !isAxindoIdUser(user) ? ' · wajib ganti password' : ''}</span></td><td><span class="tag">${isAxindoIdUser(user) ? 'AXINDO ID' : 'Login Personal'}</span>${user.oidc_last_sync_at ? `<span class="cell-meta">Sinkron ${dateTime(user.oidc_last_sync_at)}</span>` : ''}</td><td>${escapeHtml(state.roleLabels[user.role] || user.role)}</td><td>${escapeHtml(user.vendor_name || '-')}</td><td>${dateTime(user.last_login)}</td><td>${statusHtml(user.active ? 'ACTIVE' : 'INACTIVE')}</td></tr>`).join('')}
    </tbody></table></div></section>`;
  $('#user-create').addEventListener('click', () => showUserForm(null, vendors.items));
  page.querySelectorAll('[data-user-id]').forEach(row => row.addEventListener('click', () => showUserForm(data.items.find(user => user.id === row.dataset.userId), vendors.items)));
}

function showUserForm(user, vendors) {
  const axindoIdUser = isAxindoIdUser(user);
  const ssoEnabled = Boolean(state.config.auth?.oidcEnabled);
  const personalRoles = [
    ['SUPER_ADMIN', state.roleLabels.SUPER_ADMIN || 'Super Admin'],
    ['VENDOR', state.roleLabels.VENDOR || 'Vendor / Kreator']
  ];
  const currentIsLegacyLocal = user && !axindoIdUser && ssoEnabled && !personalRoles.some(([role]) => role === user.role);
  const roles = ssoEnabled && !axindoIdUser
    ? (currentIsLegacyLocal ? [[user.role, `${state.roleLabels[user.role] || user.role} (akun lokal lama)`], ...personalRoles] : personalRoles)
    : Object.entries(state.roleLabels);
  openModal(user ? 'Edit Pengguna' : (ssoEnabled ? 'Tambah Login Personal' : 'Tambah Pengguna'), `<form id="user-form"><div class="form-grid">
    <label class="field full"><span>Nama *</span><input name="name" required maxlength="200" value="${attr(user?.name)}" ${axindoIdUser ? 'disabled' : ''}></label>
    ${user ? `<label class="field"><span>Username</span><input value="${attr(user.username)}" disabled></label>` : '<label class="field"><span>Username *</span><input name="username" required minlength="3" maxlength="60" autocomplete="off"></label>'}
    ${axindoIdUser ? `<label class="field"><span>Role dari AXINDO ID</span><input value="${attr(state.roleLabels[user.role] || user.role)}" disabled><small>Ubah melalui grup pengguna di Authentik.</small></label>` : `<label class="field"><span>Role *</span><select name="role" required>${optionsHtml(roles, user?.role || (state.config.auth?.oidcEnabled ? 'SUPER_ADMIN' : 'COORDINATOR'))}</select></label>`}
    <label class="field"><span>Vendor (untuk role Vendor)</span><select name="vendorId"><option value="">Pilih vendor</option>${vendors.map(vendor => `<option value="${attr(vendor.id)}" ${vendor.id === user?.vendor_id ? 'selected' : ''}>${escapeHtml(vendor.name)}</option>`).join('')}</select></label>
    ${axindoIdUser ? '<div class="notice full">Password dikelola melalui AXINDO ID.</div>' : `<label class="field full"><span>${user ? 'Password baru (kosongkan bila tidak diubah)' : 'Password awal *'}</span><input type="password" name="password" ${user ? '' : 'required'} minlength="8" autocomplete="new-password"><small>Login Personal memakai username dan password. Minimal 8 karakter, mengandung huruf dan angka.</small></label>`}
    ${user ? `<label class="check full"><input type="checkbox" name="active" ${user.active ? 'checked' : ''}>Akun aktif</label>` : ''}
    </div><div class="form-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">Simpan Pengguna</button></div></form>`, 'Administrasi akses');
  $('#user-form [data-close-modal]').addEventListener('click', closeModal);
  $('#user-form').addEventListener('submit', async event => {
    event.preventDefault(); setLoading(true);
    try {
      const form = new FormData(event.currentTarget);
      const body = Object.fromEntries(form.entries());
      if (user) body.active = form.has('active');
      await api(user ? `/api/users/${user.id}` : '/api/users', { method: user ? 'PATCH' : 'POST', body });
      closeModal(); state.assignments = null; toast('Data pengguna disimpan.'); await renderUsers();
    } catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  });
}

async function renderAudit() {
  const data = await api('/api/audit');
  page.innerHTML = `<div class="page-head"><div><h2>Audit Log</h2><p>Aktivitas penting tercatat bersama waktu, pelaku, entitas, alasan, serta perubahan data.</p></div></div>
    <form id="audit-filter" class="card toolbar"><label class="field search-field"><span>Cari</span><input name="q" placeholder="Aksi, entitas, pelaku, atau alasan"></label><label class="field"><span>Jenis entitas</span><select name="entityType"><option value="">Semua</option>${optionsHtml([['AUTH','Autentikasi'],['CONTENT','Konten'],['CONTENT_VERSION','Versi Draft'],['MEDIA_ASSET','Media Asset'],['PUBLICATION','Publikasi'],['USER','Pengguna'],['VENDOR','Vendor'],['SETTINGS','Pengaturan'],['BACKUP','Backup']])}</select></label><button class="btn btn-ghost" type="submit">Terapkan</button></form>
    <section id="audit-results" class="card">${auditTable(data.items)}</section>`;
  $('#audit-filter').addEventListener('submit', async event => {
    event.preventDefault(); setLoading(true);
    try {
      const form = new FormData(event.currentTarget); const query = new URLSearchParams();
      if (form.get('q')) query.set('q', form.get('q')); if (form.get('entityType')) query.set('entityType', form.get('entityType'));
      $('#audit-results').innerHTML = auditTable((await api(`/api/audit?${query}`)).items);
    } catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  });
}

function auditTable(items) {
  return `<div class="table-wrap"><table><thead><tr><th>Waktu</th><th>Pelaku</th><th>Entitas</th><th>Aksi</th><th>Alasan / Ringkasan</th><th>IP</th></tr></thead><tbody>${items.map(row => `<tr><td>${dateTime(row.created_at)}</td><td>${escapeHtml(row.actor_name || 'Sistem')}</td><td><span class="tag">${escapeHtml(row.entity_type)}</span><span class="cell-meta">${escapeHtml(row.entity_id || '')}</span></td><td><span class="cell-title">${escapeHtml(labelize(row.action))}</span></td><td class="truncate">${escapeHtml(row.reason || summarizeChange(row.after))}</td><td>${escapeHtml(row.ip_address || '-')}</td></tr>`).join('') || `<tr><td colspan="6">${emptyInline('Belum ada audit log')}</td></tr>`}</tbody></table></div>`;
}

async function renderSettings() {
  const [palette, data] = await Promise.all([
    api('/api/settings/calendar-colors'),
    state.user.role === 'SUPER_ADMIN' ? api('/api/settings') : Promise.resolve(null)
  ]);
  const settings = data?.settings;
  page.innerHTML = `<div class="page-head"><div><h2>Pengaturan</h2><p>${settings ? 'Identitas aplikasi, tema, dan warna kalender.' : 'Kelola warna tahap di Kalender Konten.'}</p></div></div>
    ${settings ? `<div class="grid-2"><form id="settings-form" class="card detail-section"><h3>Identitas & Tema</h3><div class="form-grid">
      <label class="field full"><span>Nama aplikasi</span><input name="appName" required value="${attr(settings.appName)}"></label>
      <label class="field full"><span>Nama perusahaan</span><input name="companyName" required value="${attr(settings.companyName)}"></label>
      <label class="field"><span>Warna AINET / utama</span><input type="color" name="primaryColor" value="${attr(settings.primaryColor)}"></label>
      <label class="field"><span>Warna IMAS / sekunder</span><input type="color" name="secondaryColor" value="${attr(settings.secondaryColor)}"></label>
      <label class="field full"><span>Zona waktu</span><input name="timezone" value="${attr(settings.timezone)}"></label>
      <label class="field full"><span>Batas upload kolaborasi (MB)</span><input type="number" min="10" max="2048" name="maxCollaborationUploadMb" value="${attr(settings.maxCollaborationUploadMb || 500)}"><small>Berlaku untuk lampiran brief, video, dan hasil produksi. Default 500 MB.</small></label>
    </div><div class="actions" style="margin-top:16px"><button class="btn btn-primary" type="submit">Simpan Pengaturan</button></div></form>
    <form id="logo-form" class="card detail-section"><h3>Logo Perusahaan</h3>${settings.logoUrl ? `<div class="asset-preview"><img src="${attr(settings.logoUrl)}" alt="Logo saat ini" style="max-width:80%;max-height:90px"></div>` : '<div class="asset-preview">AM</div>'}<label class="field" style="margin-top:16px"><span>Logo baru (PNG/JPG/WebP)</span><input type="file" name="file" required accept="image/*"></label><button class="btn btn-ghost" style="margin-top:14px" type="submit">Upload Logo</button></form></div>` : ''}
    <form id="calendar-colors-form" class="card detail-section" style="margin-top:16px"><h3>Warna Kalender</h3><p class="muted">Warna tahap ini berlaku untuk semua pengguna.</p><div class="form-grid">
    ${Object.entries(palette.colors).map(([status, color]) => `<label class="field"><span>${escapeHtml(calendarStageLabel(status))}</span><input type="color" name="${attr(status)}" value="${safeColor(color)}"></label>`).join('')}
    </div><div class="actions" style="margin-top:16px"><button class="btn btn-primary" type="submit">Simpan Warna</button><button class="btn btn-ghost" type="button" id="reset-calendar-colors">Pulihkan Warna Bawaan</button></div></form>`;
  $('#settings-form')?.addEventListener('submit', async event => {
    event.preventDefault(); setLoading(true);
    try {
      const result = await api('/api/settings', { method: 'PATCH', body: Object.fromEntries(new FormData(event.currentTarget).entries()) });
      applyConfig(result.settings); toast('Pengaturan disimpan.');
    } catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  });
  $('#logo-form')?.addEventListener('submit', async event => {
    event.preventDefault(); setLoading(true);
    try { const result = await api('/api/settings/logo', { method: 'POST', body: new FormData(event.currentTarget) }); state.config.logoUrl = `${result.logoUrl}?v=${Date.now()}`; applyConfig(state.config); toast('Logo diperbarui.'); await renderSettings(); }
    catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  });
  const colorForm = $('#calendar-colors-form');
  colorForm.addEventListener('submit', async event => {
    event.preventDefault(); setLoading(true);
    try {
      await api('/api/settings/calendar-colors', { method: 'PATCH', body: { colors: Object.fromEntries(new FormData(colorForm)) } });
      toast('Warna kalender disimpan untuk semua pengguna.');
    } catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  });
  $('#reset-calendar-colors').addEventListener('click', () => {
    for (const [status, color] of Object.entries(palette.defaults)) colorForm.elements.namedItem(status).value = color;
    toast('Warna bawaan dipilih. Klik Simpan Warna untuk menerapkan.');
  });
}

async function renderBackups() {
  const data = await api('/api/backups');
  page.innerHTML = `<div class="page-head"><div><h2>Backup Data</h2><p>Backup manual menyimpan database, pengguna, workflow, Media Library metadata, audit, dan pengaturan. Folder upload tetap dicadangkan melalui script server.</p></div><button id="backup-create" class="btn btn-primary">＋ Buat Backup Database</button></div>
    <div class="notice warn" style="margin-bottom:16px">Untuk pemindahan server lengkap, jalankan <strong>./backup.sh</strong> agar database dan seluruh file upload masuk satu arsip.</div>
    <section class="card"><div class="table-wrap"><table><thead><tr><th>Nama Backup</th><th>Ukuran</th><th>Dibuat</th><th></th></tr></thead><tbody>${data.items.map(item => `<tr><td><span class="cell-title">${escapeHtml(item.name)}</span></td><td>${fileSize(item.size)}</td><td>${dateTime(item.createdAt)}</td><td><a class="btn btn-ghost btn-small" href="/api/backups/${encodeURIComponent(item.name)}">Unduh</a></td></tr>`).join('') || `<tr><td colspan="4">${emptyInline('Belum ada backup manual')}</td></tr>`}</tbody></table></div></section>`;
  $('#backup-create').addEventListener('click', async () => {
    setLoading(true);
    try { await api('/api/backups', { method: 'POST', body: {} }); toast('Backup database berhasil dibuat.'); await renderBackups(); }
    catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  });
}

async function renderProfile() {
  const usesAxindoId = isAxindoIdUser(state.user);
  const accountSecurity = usesAxindoId
    ? '<section class="card detail-section"><h3>Keamanan AXINDO ID</h3><div class="notice success">Akun ini masuk melalui Single Sign-On. Password, MFA, dan pemulihan akun dikelola terpusat di AXINDO ID.</div></section>'
    : '<form id="password-form" class="card detail-section"><h3>Ubah Password</h3><div class="field"><span>Password saat ini</span><input type="password" name="currentPassword" required autocomplete="current-password"></div><div class="field" style="margin-top:13px"><span>Password baru</span><input type="password" name="newPassword" required minlength="8" autocomplete="new-password"><small>Minimal 8 karakter, mengandung huruf dan angka.</small></div><button class="btn btn-primary" style="margin-top:16px" type="submit">Ubah Password</button></form>';
  const approvalPinRole = state.user.role === 'MANAGEMENT' ? 'Direksi' : 'Koordinator';
  const approvalPin = ['MANAGEMENT', 'COORDINATOR'].includes(state.user.role) ? `<form id="approval-pin-form" class="card detail-section"><h3>${state.user.approvalPinSet ? 'Ubah' : 'Buat'} PIN Approval</h3><div class="notice">PIN 8 digit ini milik pribadi ${approvalPinRole} dan digunakan pada semua link approval yang ditujukan kepada Anda. Pengirim link tidak dapat melihatnya.</div>
    ${state.user.approvalPinSet ? '<div class="field" style="margin-top:13px"><span>PIN saat ini</span><input class="pin-profile-input" type="password" name="currentPin" required inputmode="numeric" pattern="[0-9]{8}" maxlength="8" autocomplete="off"></div>' : ''}
    <div class="field" style="margin-top:13px"><span>PIN baru</span><input class="pin-profile-input" type="password" name="newPin" required inputmode="numeric" pattern="[0-9]{8}" maxlength="8" autocomplete="new-password"><small>Tepat 8 angka. Jangan berikan PIN kepada pengirim link atau pihak lain.</small></div>
    <div class="field" style="margin-top:13px"><span>Ulangi PIN baru</span><input class="pin-profile-input" type="password" name="confirmPin" required inputmode="numeric" pattern="[0-9]{8}" maxlength="8" autocomplete="new-password"></div>
    <button class="btn btn-primary" style="margin-top:16px" type="submit">Simpan PIN Approval</button></form>` : '';
  page.innerHTML = `<div class="page-head"><div><h2>Profil & Password</h2><p>Kelola keamanan akun Anda.</p></div></div>
    <div class="grid-2"><section class="card detail-section"><h3>Informasi Akun</h3><dl class="detail-list">${detailItem('Nama', state.user.name)}${detailItem('Username', '@' + state.user.username)}${detailItem('Email', state.user.email || '-')}${detailItem('Sumber akun', usesAxindoId ? 'AXINDO ID' : 'Lokal')}${detailItem('Role', state.roleLabels[state.user.role] || state.user.role)}${detailItem('Login terakhir', dateTime(state.user.lastLogin))}</dl></section>
    ${accountSecurity}${approvalPin}</div>`;
  $('#password-form')?.addEventListener('submit', async event => {
    event.preventDefault(); setLoading(true);
    try { await api('/api/profile/password', { method: 'POST', body: Object.fromEntries(new FormData(event.currentTarget).entries()) }); event.currentTarget.reset(); state.user.mustChangePassword = false; toast('Password berhasil diubah.'); }
    catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  });
  $('#approval-pin-form')?.addEventListener('submit', async event => {
    event.preventDefault(); setLoading(true);
    try {
      await api('/api/profile/approval-pin', { method: 'POST', body: Object.fromEntries(new FormData(event.currentTarget).entries()) });
      state.user.approvalPinSet = true;
      toast('PIN approval berhasil disimpan.');
      await renderProfile();
    } catch (error) { toast(error.message, true); }
    finally { setLoading(false); }
  });
}

async function showNotifications() {
  setLoading(true);
  try {
    const data = await api('/api/notifications');
    openModal('Notifikasi', `<div class="actions" style="justify-content:flex-end;margin-bottom:12px"><button id="notification-read" class="btn btn-ghost btn-small">Tandai Semua Dibaca</button></div>
      <div class="calendar-list">${data.items.map(item => `<article class="calendar-row" data-notification-link="${attr(item.link)}" style="grid-template-columns:48px 1fr"><div class="avatar">${item.read_at ? '✓' : '•'}</div><div><strong>${escapeHtml(item.title)}</strong><p class="cell-meta">${escapeHtml(item.body || '')}</p><span class="cell-meta">${dateTime(item.created_at)}</span></div></article>`).join('') || emptyState('Tidak ada notifikasi', 'Pembaruan tugas, review, approval, dan publikasi akan tampil di sini.')}</div>`, `${data.unread} belum dibaca`);
    $('#notification-read').addEventListener('click', async () => { await api('/api/notifications/read', { method: 'POST', body: {} }); updateNotificationCount(0); closeModal(); toast('Semua notifikasi ditandai dibaca.'); });
    document.querySelectorAll('[data-notification-link]').forEach(item => item.addEventListener('click', () => {
      const match = String(item.dataset.notificationLink || '').match(/^\/contents\/(.+)$/);
      if (match) showContentDetail(match[1]);
    }));
  } catch (error) { toast(error.message, true); }
  finally { setLoading(false); }
}

function updateNotificationCount(count) {
  const element = $('#notification-count');
  const value = Number(count || 0);
  element.textContent = value > 99 ? '99+' : String(value);
  element.hidden = !value;
}

function contentTable(items, trashActions = false) {
  if (!items.length) return emptyState('Belum ada konten', 'Data yang sesuai filter belum tersedia.');
  return `<div class="table-wrap"><table><thead><tr><th>Konten</th><th>Brand</th><th>Channel</th><th>Status</th><th>Pelaksana</th><th>Deadline</th><th>Prioritas</th>${trashActions ? '<th></th>' : ''}</tr></thead><tbody>${items.map(item => `<tr data-content-id="${attr(item.id)}"><td><span class="cell-title truncate">${escapeHtml(item.title)}</span><span class="cell-meta">${escapeHtml(item.content_no)} · ${escapeHtml(item.campaign || labelize(item.content_type))}</span></td><td><span class="brand-chip" style="background:${safeColor(item.brand_color)}">${escapeHtml(item.brand_code)}</span></td><td>${escapeHtml(item.channels.join(', ') || '-')}</td><td>${statusHtml(item.status, item.statusLabel)}</td><td>${escapeHtml(item.production_assistant_name || item.vendor_name || '-')}</td><td>${dateOnly(item.due_date)}<span class="cell-meta">${item.publish_at ? 'Tayang ' + dateTime(item.publish_at) : ''}</span></td><td>${priorityHtml(item.priority)}</td>${trashActions ? `<td><button class="btn btn-danger btn-small" type="button" data-trash-content="${attr(item.id)}" data-content-no="${attr(item.content_no)}" data-content-title="${attr(item.title)}">Hapus</button></td>` : ''}</tr>`).join('')}</tbody></table></div>`;
}

function pipelineCard(item) {
  return `<article class="pipeline-card" data-content-id="${attr(item.id)}"><div class="actions"><span class="brand-chip" style="background:${safeColor(item.brand_color)}">${escapeHtml(item.brand_code)}</span>${priorityHtml(item.priority)}</div><h4>${escapeHtml(item.title)}</h4><p>${escapeHtml(item.content_no)} · ${escapeHtml(item.vendor_name || 'Belum ada vendor')}</p><div class="pipeline-card-foot"><span>${statusHtml(item.status, item.statusLabel)}</span><span>${dateOnly(item.due_date)}</span></div></article>`;
}

function contentMiniRow(item) {
  const date = item.publish_at || item.due_date;
  const parsed = date ? new Date(date) : null;
  return `<article class="calendar-row" data-content-id="${attr(item.id)}"><div class="calendar-date"><strong>${parsed && !Number.isNaN(parsed) ? String(parsed.getDate()).padStart(2, '0') : '--'}</strong><span>${parsed && !Number.isNaN(parsed) ? parsed.toLocaleDateString('id-ID', { month: 'short' }) : 'TBD'}</span></div><div><strong>${escapeHtml(item.title)}</strong><p class="cell-meta">${escapeHtml(item.content_no)} · ${escapeHtml(item.vendor_name || 'Belum ditugaskan')}</p></div>${statusHtml(item.status, item.statusLabel)}</article>`;
}

function calendarRows(items) {
  return items.length ? items.map(contentMiniRow).join('') : `<div class="card">${emptyState('Jadwal kosong', 'Belum ada deadline atau rencana tayang pada periode ini.')}</div>`;
}

function calendarItemDate(item) {
  return String(item.publish_at || item.due_date || '').slice(0, 10);
}

function contentCalendar(items, cursor, selectedDate, today, palette = {}) {
  const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const startOffset = (first.getDay() + 6) % 7;
  const gridStart = new Date(first.getFullYear(), first.getMonth(), 1 - startOffset);
  const grouped = items.reduce((result, item) => {
    const key = calendarItemDate(item);
    if (key) (result[key] ||= []).push(item);
    return result;
  }, {});
  const monthLabel = cursor.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  const days = Array.from({ length: 42 }, (_, index) => {
    const date = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + index);
    const key = dateInput(date);
    const dayItems = grouped[key] || [];
    const outside = date.getMonth() !== cursor.getMonth();
    const classes = ['content-calendar-day', outside ? 'outside' : '', key === dateInput(today) ? 'today' : '', key === selectedDate ? 'selected' : ''].filter(Boolean).join(' ');
    return `<div class="${classes}" data-calendar-date="${key}"><div class="content-calendar-date"><span>${date.getDate()}</span>${dayItems.length ? `<small>${dayItems.length}</small>` : ''}</div><div class="content-calendar-events">${dayItems.slice(0, 3).map(item => calendarEvent(item, palette)).join('')}${dayItems.length > 3 ? `<button class="calendar-more" type="button">+${dayItems.length - 3} lainnya</button>` : ''}</div></div>`;
  }).join('');
  const selectedItems = grouped[selectedDate] || [];
  const selectedLabel = new Date(`${selectedDate}T12:00:00`).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  return `<section class="card content-calendar-card"><header class="content-calendar-toolbar"><div><span class="eyebrow">Bulan</span><h3>${escapeHtml(monthLabel)}</h3></div><div class="actions"><button class="btn btn-ghost btn-small" type="button" data-calendar-nav="-1" aria-label="Bulan sebelumnya">‹</button><button class="btn btn-ghost btn-small" type="button" data-calendar-nav="today">Hari Ini</button><button class="btn btn-ghost btn-small" type="button" data-calendar-nav="1" aria-label="Bulan berikutnya">›</button></div></header><div class="calendar-status-legend">${Object.entries(palette).map(([status,color]) => `<span><i style="background:${safeColor(color)}"></i>${escapeHtml(calendarStageLabel(status))}</span>`).join('')}</div><div class="content-calendar-weekdays">${['Sen','Sel','Rab','Kam','Jum','Sab','Min'].map(day => `<span>${day}</span>`).join('')}</div><div class="content-calendar-grid">${days}</div></section>
    <section class="card calendar-agenda"><div class="card-head"><div><span class="eyebrow">Agenda terpilih</span><h3>${escapeHtml(selectedLabel)}</h3></div><span class="tag">${selectedItems.length} konten</span></div><div class="card-body">${selectedItems.length ? `<div class="calendar-list">${selectedItems.map(contentMiniRow).join('')}</div>` : emptyInline('Belum ada deadline atau jadwal publikasi pada tanggal ini.')}</div></section>`;
}

function calendarEvent(item, palette) {
  const time = item.publish_at ? new Date(item.publish_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : 'Deadline';
  return `<button class="content-calendar-event" style="--calendar-color:${safeColor(palette[item.status])}" type="button" data-content-id="${attr(item.id)}" title="${attr(item.title + ' · ' + calendarStageLabel(item.status))}"><span class="calendar-event-brand" style="background:${safeColor(item.brand_color)}"></span><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(time)} · ${escapeHtml(item.brand_code)}</small></button>`;
}

function calendarStageLabel(status) {
  return ({ REQUESTED: 'Konten Baru', BRIEFED: 'Brief Disiapkan', ASSIGNED: 'Ditugaskan', IN_PRODUCTION: 'Produksi',
    DRAFT_SUBMITTED: 'Menunggu Review', IN_REVIEW: 'Review Koordinator', REVISION_REQUIRED: 'Perlu Revisi',
    APPROVAL_PENDING: 'Approval Direksi', APPROVED: 'Disetujui', SCHEDULED: 'Terjadwal',
    PUBLISHED: 'Tayang', CANCELLED: 'Dibatalkan' })[status] || status;
}

function bindContentOpeners(root) {
  root.querySelectorAll('[data-content-id]').forEach(element => element.addEventListener('click', event => {
    const interactive = event.target.closest('a,button');
    if (interactive && interactive !== element) return;
    showContentDetail(element.dataset.contentId);
  }));
}

function openModal(title, body, eyebrow = 'Media Hub') {
  $('#modal-title').textContent = title;
  $('#modal-eyebrow').textContent = eyebrow;
  $('#modal-body').innerHTML = body;
  $('#modal').hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  $('#modal').hidden = true;
  $('#modal-body').innerHTML = '';
  document.body.style.overflow = '';
}

function isPreviewableMime(mime) {
  return /^(image|video|audio)\//.test(String(mime || '')) || mime === 'application/pdf';
}

function mediaPreviewButton(file) {
  if (!isPreviewableMime(file.mime_type)) return '<span class="tag">Perlu diunduh</span>';
  const label = String(file.mime_type || '').startsWith('video/') || String(file.mime_type || '').startsWith('audio/') ? 'Putar' : 'Lihat';
  return `<button class="btn btn-primary btn-small" type="button" data-media-preview="${attr(file.fileUrl)}" data-media-mime="${attr(file.mime_type)}" data-media-name="${attr(file.original_name)}">${label}</button>`;
}

function bindMediaPreviewers(root = document) {
  root.querySelectorAll('[data-media-preview]').forEach(button => button.addEventListener('click', () => {
    openMediaPreview(button.dataset.mediaPreview, button.dataset.mediaMime, button.dataset.mediaName);
  }));
}

function openMediaPreview(url, mime, name) {
  closeMediaPreview();
  let media = '';
  if (String(mime).startsWith('image/')) media = `<img src="${attr(url)}" alt="${attr(name)}">`;
  else if (String(mime).startsWith('video/')) media = `<video src="${attr(url)}" controls playsinline preload="metadata"></video>`;
  else if (String(mime).startsWith('audio/')) media = `<audio src="${attr(url)}" controls preload="metadata"></audio>`;
  else if (mime === 'application/pdf') media = `<iframe src="${attr(url)}" title="${attr(name)}"></iframe>`;
  const overlay = document.createElement('div');
  overlay.className = 'media-preview-overlay';
  overlay.innerHTML = `<button class="media-preview-backdrop" type="button" aria-label="Tutup preview"></button><section class="media-preview-panel" role="dialog" aria-modal="true" aria-label="Preview ${attr(name)}"><header><div><span class="eyebrow">Preview berkas</span><strong>${escapeHtml(name)}</strong></div><div class="actions">${String(mime).startsWith('video/') ? '<button class="btn btn-ghost btn-small" type="button" data-media-fullscreen>Layar penuh</button>' : ''}<a class="btn btn-ghost btn-small" href="${attr(url)}?download=1">Unduh</a><button class="icon-btn" type="button" data-close-media aria-label="Tutup">×</button></div></header><div class="media-preview-stage">${media}</div></section>`;
  document.body.appendChild(overlay);
  overlay.querySelector('.media-preview-backdrop').addEventListener('click', closeMediaPreview);
  overlay.querySelector('[data-close-media]').addEventListener('click', closeMediaPreview);
  overlay.querySelector('[data-media-fullscreen]')?.addEventListener('click', () => {
    const video = overlay.querySelector('video');
    if (video.requestFullscreen) video.requestFullscreen();
    else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
  });
}

function closeMediaPreview() {
  const overlay = document.querySelector('.media-preview-overlay');
  if (!overlay) return;
  overlay.querySelectorAll('video,audio').forEach(media => media.pause());
  overlay.remove();
}

function closeNavigation() { document.body.classList.remove('nav-open'); }
function setLoading(value) { $('#loading').hidden = !value; }

function toast(message, error = false) {
  const element = document.createElement('div');
  element.className = `toast${error ? ' error' : ''}`;
  element.textContent = message;
  $('#toast-region').appendChild(element);
  setTimeout(() => element.remove(), 4200);
}

function has(permission) {
  if (!permission) return false;
  return state.permissions.has('*') || state.permissions.has(permission);
}

function hasAssistantDelegation(permission, coordinatorId = null) {
  if (state.user?.role !== 'ASSISTANT_COORDINATOR') return false;
  return state.assistantDelegations.some(item => item.active && item.permissions?.includes(permission) && (!coordinatorId || item.coordinator_id === coordinatorId));
}

function toggleTheme() {
  document.body.classList.toggle('dark');
  localStorage.setItem('media-hub-theme', document.body.classList.contains('dark') ? 'dark' : 'light');
}

function applySavedTheme() {
  document.body.classList.toggle('dark', localStorage.getItem('media-hub-theme') === 'dark');
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>'"]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character]);
}

function attr(value) { return escapeHtml(value ?? ''); }
function firstName(value) { return String(value || 'Pengguna').trim().split(/\s+/)[0]; }
function initials(value) { return String(value || 'A').trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase(); }
function number(value) { return new Intl.NumberFormat('id-ID').format(Number(value || 0)); }
function rupiah(value) { return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(value || 0)); }
function dateOnly(value) {
  if (!value) return '-';
  const date = new Date(String(value).length === 10 ? `${value}T00:00:00` : value);
  return Number.isNaN(date) ? '-' : date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
}
function dateTime(value) {
  if (!value) return '-';
  const date = new Date(value);
  return Number.isNaN(date) ? '-' : date.toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}
function dateInput(date) {
  const adjusted = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return adjusted.toISOString().slice(0, 10);
}
function toLocalDateTime(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date)) return '';
  const adjusted = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return adjusted.toISOString().slice(0, 16);
}
function fileSize(value) {
  const bytes = Number(value || 0);
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${(bytes / 1024 ** index).toFixed(index ? 1 : 0)} ${units[index]}`;
}
function labelize(value) { return String(value || '-').toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase()); }
function statusClass(value) { return String(value || '').toLowerCase().replace(/_/g, '-'); }
function statusHtml(value, customLabel = '') { return `<span class="status ${statusClass(value)}">${escapeHtml(customLabel || state.statusLabels[value] || assetStatusLabel(value) || labelize(value))}</span>`; }
function priorityHtml(value) { return `<span class="priority ${statusClass(value)}">${escapeHtml(({ LOW: 'Rendah', NORMAL: 'Normal', HIGH: 'Tinggi', URGENT: 'Mendesak' })[value] || value)}</span>`; }
function safeColor(value) { return /^#[0-9a-f]{6}$/i.test(String(value || '')) ? value : '#2563eb'; }
function brandColor(code) { return code === 'IMAS' ? 'var(--secondary)' : 'var(--primary)'; }
function assetStatusLabel(value) { return ({ ACTIVE: 'Aktif', EXPIRED: 'Kedaluwarsa', ARCHIVED: 'Arsip', INACTIVE: 'Nonaktif' })[value] || labelize(value); }
function categoryLabel(value) { return ({ BRAND_CENTER: 'Brand Center', BROCHURE_PRODUCT: 'Brosur & Produk', CONTENT_TEMPLATE: 'Template Konten', PHOTO_VIDEO: 'Foto / Video Final', CAMPAIGN: 'Materi Kampanye', ARCHIVE: 'Arsip' })[value] || labelize(value); }
function categoryOptions(selected = '') { return optionsHtml([['BRAND_CENTER','Brand Center'],['BROCHURE_PRODUCT','Brosur & Produk'],['CONTENT_TEMPLATE','Template Konten'],['PHOTO_VIDEO','Foto / Video Final'],['CAMPAIGN','Materi Kampanye'],['ARCHIVE','Arsip']], selected); }
function rawFootageCategoryLabel(value) { return ({ VIDEO_RAW: 'Video Mentah', PHOTO_RAW: 'Foto Mentah', DRONE: 'Drone Footage', EVENT_DOCUMENTATION: 'Dokumentasi Kegiatan', INFRASTRUCTURE: 'Infrastruktur & Teknisi', PRODUCT_SERVICE: 'Produk & Layanan', TALENT_TESTIMONIAL: 'Talent & Testimoni', LOCATION_AMBIENCE: 'Lokasi & Suasana', OTHER: 'Lainnya' })[value] || labelize(value); }
function rawFootageCategoryOptions(selected = '') { return optionsHtml([['VIDEO_RAW','Video Mentah'],['PHOTO_RAW','Foto Mentah'],['DRONE','Drone Footage'],['EVENT_DOCUMENTATION','Dokumentasi Kegiatan'],['INFRASTRUCTURE','Infrastruktur & Teknisi'],['PRODUCT_SERVICE','Produk & Layanan'],['TALENT_TESTIMONIAL','Talent & Testimoni'],['LOCATION_AMBIENCE','Lokasi & Suasana'],['OTHER','Lainnya']], selected); }
function brandOptions(selected = '') { return state.brands.map(brand => `<option value="${attr(brand.id)}" ${brand.id === selected ? 'selected' : ''}>${escapeHtml(brand.name)}</option>`).join(''); }
function statusOptions(allowed = null) {
  if (allowed?.length) return allowed.map(value => `<option value="${attr(value)}">${escapeHtml(state.statusLabels[value] || labelize(value))}</option>`).join('');
  const stages = [
    ['REQUESTED,BRIEFED,ASSIGNED', 'Brief & Diskusi'], ['IN_PRODUCTION', 'Produksi'],
    ['DRAFT_SUBMITTED,IN_REVIEW', 'Review Koordinator'], ['REVISION_REQUIRED', 'Revisi Produksi'],
    ['APPROVAL_PENDING', 'Approval Direksi'], ['APPROVED', 'Disetujui'],
    ['SCHEDULED', 'Terjadwal'], ['PUBLISHED', 'Selesai Tayang'], ['CANCELLED', 'Dibatalkan']
  ];
  return stages.map(([value, label]) => `<option value="${attr(value)}">${escapeHtml(label)}</option>`).join('');
}
function optionsHtml(entries, selected = '') {
  return entries.map(([value, label]) => `<option value="${attr(value)}" ${value === selected ? 'selected' : ''}>${escapeHtml(label)}</option>`).join('');
}
function detailItem(label, value) { return `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value || '-')}</dd></div>`; }
function emptyInline(message) { return `<p class="muted" style="margin:8px 0">${escapeHtml(message)}</p>`; }
function emptyState(title, description) { return `<div class="empty"><div class="empty-icon">◇</div><h3>${escapeHtml(title)}</h3><p>${escapeHtml(description)}</p></div>`; }
function errorState(message) { return `<div class="card">${emptyState('Halaman tidak dapat dimuat', message)}</div>`; }
function summarizeChange(value) {
  if (!value || typeof value !== 'object') return '-';
  return Object.entries(value).slice(0, 3).map(([key, item]) => `${labelize(key)}: ${typeof item === 'object' ? 'data' : item}`).join(' · ');
}
function assetIcon(asset) {
  if (String(asset.mime_type || '').startsWith('image/')) return '▧';
  if (String(asset.mime_type || '').startsWith('video/')) return '▶';
  if (asset.category === 'BRAND_CENTER') return 'A';
  if (asset.category === 'BROCHURE_PRODUCT') return '▤';
  if (asset.category === 'CONTENT_TEMPLATE') return '▦';
  return '◇';
}

function assetThumbnail(asset) {
  const mime = String(asset.mime_type || '');
  const hasCover = Boolean(asset.coverFileUrl);
  const isImage = mime.startsWith('image/');
  const isVideo = mime.startsWith('video/');
  const label = hasCover ? 'Cover' : isImage ? 'Foto' : isVideo ? 'Video' : labelize((asset.original_name || '').split('.').pop() || 'File');
  const previewUrl = isPreviewableMime(mime) && asset.fileUrl ? asset.fileUrl : hasCover ? asset.coverFileUrl : '';
  const previewMime = isPreviewableMime(mime) && asset.fileUrl ? mime : hasCover ? (asset.cover_mime_type || 'image/jpeg') : '';
  const previewName = isPreviewableMime(mime) && asset.fileUrl ? asset.original_name : asset.cover_original_name;
  const media = galleryImage(asset.thumbnailUrl);
  const previewAction = previewUrl
    ? `<button class="asset-thumbnail-action" type="button" data-media-preview="${attr(previewUrl)}" data-media-mime="${attr(previewMime)}" data-media-name="${attr(previewName || asset.title)}" aria-label="Preview ${attr(asset.title)}"></button>`
    : '';
  return `<div class="asset-preview asset-thumbnail ${media ? 'has-thumbnail-media' : 'thumbnail-icon-only'}">
    <span class="asset-thumbnail-fallback" aria-hidden="true">${assetIcon(asset)}</span>${media}${previewAction}
    <span class="asset-thumbnail-type">${escapeHtml(label)}</span>${isVideo ? '<span class="asset-thumbnail-play" aria-hidden="true">▶</span>' : ''}
  </div>`;
}
function externalLink(value) {
  if (!value) return 'Tanpa URL';
  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol)) return escapeHtml(value);
    return `<a href="${attr(url.href)}" target="_blank" rel="noopener noreferrer">Buka publikasi</a>`;
  } catch { return escapeHtml(value); }
}

function referenceLink(value) {
  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol)) return '';
    return `<a class="reference-link" href="${attr(url.href)}" target="_blank" rel="noopener noreferrer"><span>${escapeHtml(url.hostname)}</span><small>${escapeHtml(url.href)}</small></a>`;
  } catch { return ''; }
}
