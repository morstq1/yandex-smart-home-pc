'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const ICONS = {
  home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/> <path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  grid: '<rect width="7" height="7" x="3" y="3" rx="1"/> <rect width="7" height="7" x="14" y="3" rx="1"/> <rect width="7" height="7" x="14" y="14" rx="1"/> <rect width="7" height="7" x="3" y="14" rx="1"/>',
  sparkles: '<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/> <path d="M20 2v4"/> <path d="M22 4h-4"/> <circle cx="4" cy="20" r="2"/>',
  rooms: '<path d="M10 21H2"/> <path d="M10 3H7a2 2 0 0 0-2 2v16"/> <path d="M14 12h.01"/> <path d="M19 21V5a2 2 0 0 0-1.675-1.974l-6.163-1.013A1 1 0 0 0 10 3v18a1 1 0 0 0 1.124.992z"/> <path d="M22 21h-3"/>',
  settings: '<path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"/> <circle cx="12" cy="12" r="3"/>',
  search: '<path d="m21 21-4.34-4.34"/> <circle cx="11" cy="11" r="8"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/> <path d="M21 3v5h-5"/> <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/> <path d="M8 16H3v5"/>',
  moon: '<path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/>',
  sun: '<circle cx="12" cy="12" r="4"/> <path d="M12 2v2"/> <path d="M12 20v2"/> <path d="m4.93 4.93 1.41 1.41"/> <path d="m17.66 17.66 1.41 1.41"/> <path d="M2 12h2"/> <path d="M20 12h2"/> <path d="m6.34 17.66-1.41 1.41"/> <path d="m19.07 4.93-1.41 1.41"/>',
  plus: '<path d="M5 12h14"/> <path d="M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  square: '<rect width="18" height="18" x="3" y="3" rx="2"/>',
  x: '<path d="M18 6 6 18"/> <path d="m6 6 12 12"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/> <path d="M9 18h6"/> <path d="M10 22h4"/>',
  plug: '<path d="M6.3 20.3a2.4 2.4 0 0 0 3.4 0L12 18l-6-6-2.3 2.3a2.4 2.4 0 0 0 0 3.4Z"/> <path d="m2 22 3-3"/> <path d="M7.5 13.5 10 11"/> <path d="M10.5 16.5 13 14"/> <path d="m18 3-4 4h6l-4 4"/>',
  speaker: '<rect width="16" height="20" x="4" y="2" rx="2"/> <path d="M12 6h.01"/> <circle cx="12" cy="14" r="4"/> <path d="M12 14h.01"/>',
  tv: '<path d="m17 2-5 5-5-5"/> <rect width="20" height="15" x="2" y="7" rx="2"/>',
  thermometer: '<path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0"/>',
  droplet: '<path d="M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05"/> <path d="M12.56 6.6A11 11 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97"/>',
  fan: '<path d="M10.827 16.379a6.082 6.082 0 0 1-8.618-7.002l5.412 1.45a6.082 6.082 0 0 1 7.002-8.618l-1.45 5.412a6.082 6.082 0 0 1 8.618 7.002l-5.412-1.45a6.082 6.082 0 0 1-7.002 8.618z"/> <path d="M12 12v.01"/>',
  snow: '<path d="m10 20-1.25-2.5L6 18"/> <path d="M10 4 8.75 6.5 6 6"/> <path d="m14 20 1.25-2.5L18 18"/> <path d="m14 4 1.25 2.5L18 6"/> <path d="m17 21-3-6h-4"/> <path d="m17 3-3 6 1.5 3"/> <path d="M2 12h6.5L10 9"/> <path d="m20 10-1.5 2 1.5 2"/> <path d="M22 12h-6.5L14 15"/> <path d="m4 10 1.5 2L4 14"/> <path d="m7 21 3-6-1.5-3"/> <path d="m7 3 3 6h4"/>',
  vacuum: '<path d="M12 8V4H8"/> <rect width="16" height="12" x="4" y="8" rx="2"/> <path d="M2 14h2"/> <path d="M20 14h2"/> <path d="M15 13v2"/> <path d="M9 13v2"/>',
  kettle: '<path d="M10 2v2"/> <path d="M14 2v2"/> <path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/> <path d="M6 2v2"/>',
  curtain: '<path d="M3 3h18"/> <path d="M20 7H8"/> <path d="M20 11H8"/> <path d="M10 19h10"/> <path d="M8 15h12"/> <path d="M4 3v14"/> <circle cx="4" cy="19" r="2"/>',
  camera: '<path d="M16.75 12h3.632a1 1 0 0 1 .894 1.447l-2.034 4.069a1 1 0 0 1-1.708.134l-2.124-2.97"/> <path d="M17.106 9.053a1 1 0 0 1 .447 1.341l-3.106 6.211a1 1 0 0 1-1.342.447L3.61 12.3a2.92 2.92 0 0 1-1.3-3.91L3.69 5.6a2.92 2.92 0 0 1 3.92-1.3z"/> <path d="M2 19h3.76a2 2 0 0 0 1.8-1.1L9 15"/> <path d="M2 21v-4"/> <path d="M7 9h.01"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/> <path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/> <path d="m9 12 2 2 4-4"/>',
  sensor: '<path d="M4.9 16.1C1 12.2 1 5.8 4.9 1.9"/> <path d="M7.8 4.7a6.14 6.14 0 0 0-.8 7.5"/> <circle cx="12" cy="9" r="2"/> <path d="M16.2 4.8c2 2 2.26 5.11.8 7.47"/> <path d="M19.1 1.9a9.96 9.96 0 0 1 0 14.1"/> <path d="M9.5 18h5"/> <path d="m8 22 4-11 4 11"/>',
  washer: '<path d="M3 6h3"/> <path d="M17 6h.01"/> <rect width="18" height="20" x="3" y="2" rx="2"/> <circle cx="12" cy="13" r="5"/> <path d="M12 18a2.5 2.5 0 0 0 0-5 2.5 2.5 0 0 1 0-5"/>',
  fridge: '<path d="M5 6a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/> <path d="M5 10h14"/> <path d="M15 7v6"/>',
  coffee: '<path d="M10 2v2"/> <path d="M14 2v2"/> <path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/> <path d="M6 2v2"/>',
  star: '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z"/>',
  play: '<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>',
  pause: '<rect x="14" y="3" width="5" height="18" rx="1"/> <rect x="5" y="3" width="5" height="18" rx="1"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/> <path d="M12 9v4"/> <path d="M12 17h.01"/>',
  heart: '<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/>',
  sofa: '<path d="M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3"/> <path d="M2 16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z"/> <path d="M4 18v2"/> <path d="M20 18v2"/> <path d="M12 4v9"/>',
  bed: '<path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8"/> <path d="M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"/> <path d="M12 4v6"/> <path d="M2 18h20"/>',
  bath: '<path d="M10 4 8 6"/> <path d="M17 19v2"/> <path d="M2 12h20"/> <path d="M7 19v2"/> <path d="M9 5 7.621 3.621A2.121 2.121 0 0 0 4 5v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/>',
  desk: '<path d="M10.293 2.293a1 1 0 0 1 1.414 0l2.5 2.5 5.994 1.227a1 1 0 0 1 .506 1.687l-7 7a1 1 0 0 1-1.687-.506l-1.227-5.994-2.5-2.5a1 1 0 0 1 0-1.414z"/> <path d="m14.207 4.793-3.414 3.414"/> <path d="M3 20a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/> <path d="m9.086 6.5-4.793 4.793a1 1 0 0 0-.18 1.17L7 18"/>',
  door: '<path d="M19 21V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v16"/> <path d="M2 21h20"/> <path d="M9 12h.01"/>',
  leaf: '<path d="M11 20a10 10 0 0 0 10-10 25.9 25.9 0 0 0-1.04-7.281 1 1 0 0 0-1.755-.325C15.833 5.5 13 5.5 9.8 6.1A7 7 0 0 0 11 20"/> <path d="M2 21a5 5 0 0 1 2.911-4.544C7.613 15.212 8.351 15.24 11 13"/>',
  music: '<path d="M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19"/> <circle cx="18" cy="16" r="3"/> <circle cx="6" cy="19" r="3"/>',
  zap: '<path d="M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z"/>',
  wifi: '<path d="M12 20h.01"/> <path d="M2 8.82a15 15 0 0 1 20 0"/> <path d="M5 12.859a10 10 0 0 1 14 0"/> <path d="M8.5 16.429a5 5 0 0 1 7 0"/>',
  trash: '<path d="M10 11v6"/> <path d="M14 11v6"/> <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/> <path d="M3 6h18"/> <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  external: '<path d="M15 3h6v6"/> <path d="M10 14 21 3"/> <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  info: '<circle cx="12" cy="12" r="10"/> <path d="M12 16v-4"/> <path d="M12 8h.01"/>',
  clock: '<circle cx="12" cy="12" r="10"/> <path d="M12 6v6l4 2"/>',
  sliders: '<path d="M10 5H3"/> <path d="M12 19H3"/> <path d="M14 3v4"/> <path d="M16 17v4"/> <path d="M21 12h-9"/> <path d="M21 19h-5"/> <path d="M21 5h-7"/> <path d="M8 10v4"/> <path d="M8 12H3"/>',
  palette: '<path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"/> <circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/> <circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/> <circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/> <circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/>',
  download: '<path d="M12 15V3"/> <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/> <path d="m7 10 5 5 5-5"/>',
  update: '<circle cx="12" cy="12" r="10"/> <path d="m16 12-4-4-4 4"/> <path d="M12 16V8"/>',
  phone: '<path d="M13 2a9 9 0 0 1 9 9"/> <path d="M13 6a5 5 0 0 1 5 5"/> <path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"/>',
  baby: '<path d="M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5"/> <path d="M15 12h.01"/> <path d="M19.38 6.813A9 9 0 0 1 20.8 10.2a2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1"/> <path d="M9 12h.01"/>',
  mic: '<path d="M12 19v3"/> <path d="M19 10v2a7 7 0 0 1-14 0v-2"/> <rect x="9" y="2" width="6" height="13" rx="3"/>',
  power: '<path d="M12 2v10"/> <path d="M18.4 6.6a9 9 0 1 1-12.77.04"/>',
};

function icon(name, className = '') {
  return `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.grid}</svg>`;
}
function hydrateIcons(root = document) {
  $$('[data-icon]', root).forEach((el) => { el.innerHTML = icon(el.dataset.icon); });
}
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[char]));
}
function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
function plural(count, forms) {
  const mod10 = count % 10; const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
  return forms[2];
}
function formatNumber(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return String(value ?? '');
  return new Intl.NumberFormat('ru-RU', { maximumFractionDigits: Math.abs(number) < 10 ? 1 : 0 }).format(number);
}

const browserFallback = !window.yandexHome;
const api = window.yandexHome || {
  async bootstrap() {
    let settings = {};
    try { settings = JSON.parse(localStorage.getItem('yandex-home-settings') || '{}'); } catch {}
    return { appName: 'Дом с Алисой для ПК', version: '1.2.0', platform: 'browser', signedIn: false, settings };
  },
  async saveSettings(patch) {
    let settings = {};
    try { settings = JSON.parse(localStorage.getItem('yandex-home-settings') || '{}'); } catch {}
    settings = { ...settings, ...patch };
    localStorage.setItem('yandex-home-settings', JSON.stringify(settings));
    return settings;
  },
  async login() { throw new Error('OAuth-вход работает в установленном приложении для Windows.'); },
  async logout() { return { ok: true }; },
  async loadHome() { throw new Error('Сначала войдите через OAuth.'); },
  async deviceAction() { return { ok: true }; },
  async groupAction() { return { ok: true }; },
  async runScenario() { return { ok: true }; },
  async deleteDevice() { return { ok: true }; },
  async openExternal(url) { window.open(url, '_blank', 'noopener'); return { ok: true }; },
  async checkUpdate() { return { current: '1.2.0', update: null }; },
  async installUpdate() { throw new Error('Обновление работает в установленном приложении.'); },
  onUpdateProgress() {},
  async minimize() {}, async toggleMaximize() { return false; }, async close() {}, async quit() {},
  onRefreshRequest() {}, onWindowState() {},
  async openAssistant() { throw new Error('Алиса работает в установленном приложении.'); },
  async assistantSettings() { return { baseUrl: 'https://api.groq.com/openai/v1', model: 'llama-3.3-70b-versatile', hasKey: false }; },
  async saveAssistantSettings() { return { hasKey: false }; },
};

const state = {
  bootstrap: null,
  settings: {},
  signedIn: false,
  loading: false,
  home: null,
  view: 'home',
  roomId: 'all',
  category: 'all',
  query: '',
  detail: null,
  runningScenarios: new Set(),
  lastUpdated: null,
  pollTimer: null,
  update: null,
  updateChecked: false,
};

const content = $('#content');
const detailSheet = $('#detailSheet');
const sheetBackdrop = $('#sheetBackdrop');
const modalBackdrop = $('#modalBackdrop');
const modalContent = $('#modalContent');

function applySettings() {
  const s = state.settings;
  document.body.dataset.theme = s.theme === 'light' ? 'light' : 'dark';
  document.body.dataset.background = s.background || 'aurora';
  document.body.dataset.compact = String(Boolean(s.compact));
  document.body.dataset.reduceMotion = String(Boolean(s.reduceMotion));
  const glass = clamp(Number(s.glass) || 78, 35, 100);
  const t = (glass - 35) / 65;
  document.documentElement.style.setProperty('--glass-alpha', String(.34 + t * .42));
  document.documentElement.style.setProperty('--glass-soft-alpha', String(.25 + t * .34));
  document.documentElement.style.setProperty('--glass-deep-alpha', String(.52 + t * .34));
  document.documentElement.style.setProperty('--glass-blur', `${Math.round(15 + t * 25)}px`);
  $('#themeButton').innerHTML = icon(s.theme === 'light' ? 'moon' : 'sun');
}
async function saveSettings(patch) {
  state.settings = { ...state.settings, ...patch };
  applySettings();
  try { state.settings = { ...state.settings, ...(await api.saveSettings(patch)) }; } catch {}
  applySettings();
}

function normalizeHome(raw) {
  const home = raw && typeof raw === 'object' ? structuredClone(raw) : {};
  home.households = Array.isArray(home.households) ? home.households : [];
  home.rooms = Array.isArray(home.rooms) ? home.rooms : [];
  home.groups = Array.isArray(home.groups) ? home.groups : [];
  home.devices = Array.isArray(home.devices) ? home.devices : [];
  home.scenarios = Array.isArray(home.scenarios) ? home.scenarios : [];
  if (!home.households.length) home.households = [{ id: '', name: 'Мой дом' }];
  return home;
}
function currentHousehold() {
  const households = state.home?.households || [];
  return households.find((h) => h.id === state.settings.householdId) || households[0] || { id: '', name: 'Мой дом' };
}
function inHousehold(item) {
  const household = currentHousehold();
  return !household.id || !item.household_id || item.household_id === household.id;
}
function rooms() { return (state.home?.rooms || []).filter(inHousehold); }
function devices() { return (state.home?.devices || []).filter(inHousehold); }
function groups() { return (state.home?.groups || []).filter(inHousehold); }
function scenarios() { return state.home?.scenarios || []; }
function roomById(id) { return rooms().find((room) => room.id === id); }
function deviceById(id) { return devices().find((device) => device.id === id); }
function groupById(id) { return groups().find((group) => group.id === id); }
function entityByRef(kind, id) { return kind === 'group' ? groupById(id) : deviceById(id); }
function capability(entity, type, instance) {
  return (entity?.capabilities || []).find((cap) => cap.type === type && (!instance || capInstance(cap) === instance));
}
function capInstance(cap) { return cap?.state?.instance || cap?.parameters?.instance || ''; }
function capValue(cap) { return cap?.state?.value; }
function isOnline(device) {
  if (!device) return false;
  if (typeof device.online === 'boolean') return device.online;
  const status = device.state?.status || device.status || device.state_info?.status;
  if (typeof status === 'string') return status.toLowerCase() !== 'offline';
  if (typeof device.state === 'string') return device.state.toLowerCase() !== 'offline';
  return true;
}
function isOn(entity) {
  const value = capValue(capability(entity, 'devices.capabilities.on_off', 'on'));
  return typeof value === 'boolean' ? value : null;
}
function propertyValue(entity, instance) {
  const prop = (entity?.properties || []).find((item) => item.state?.instance === instance || item.parameters?.instance === instance);
  return prop?.state?.value;
}

const TYPE_LABELS = [
  ['smart_speaker', 'Колонка с Алисой'], ['light', 'Свет'], ['socket', 'Розетка'], ['switch', 'Выключатель'],
  ['thermostat.ac', 'Кондиционер'], ['thermostat', 'Термостат'], ['media_device.tv', 'Телевизор'],
  ['media_device', 'Медиаустройство'], ['cooking.kettle', 'Чайник'], ['cooking', 'Кухонная техника'],
  ['vacuum_cleaner', 'Робот-пылесос'], ['openable.curtain', 'Шторы'], ['openable', 'Открывается'],
  ['humidifier', 'Увлажнитель'], ['air_purifier', 'Очиститель воздуха'], ['fan', 'Вентилятор'],
  ['camera', 'Камера'], ['sensor', 'Датчик'], ['washing_machine', 'Стиральная машина'],
  ['dishwasher', 'Посудомоечная машина'], ['refrigerator', 'Холодильник'], ['coffee', 'Кофемашина'],
  ['lock', 'Замок'], ['heater', 'Обогреватель'], ['pet_drinking_fountain', 'Поилка для питомца'],
];
function typeLabel(entity, kind = 'device') {
  if (kind === 'group') return 'Группа устройств';
  const type = String(entity?.type || '');
  return TYPE_LABELS.find(([part]) => type.includes(part))?.[1] || 'Устройство';
}
function categoryOf(entity) {
  const type = String(entity?.type || '');
  if (type.includes('light')) return 'light';
  if (type.includes('sensor')) return 'sensors';
  if (type.includes('thermostat') || type.includes('humidifier') || type.includes('air_purifier') || type.includes('fan') || type.includes('heater')) return 'climate';
  if (type.includes('smart_speaker') || type.includes('media_device')) return 'media';
  if (type.includes('socket') || type.includes('switch')) return 'power';
  if (type.includes('camera') || type.includes('lock')) return 'security';
  return 'other';
}
const CATEGORIES = [
  { id: 'all', name: 'Все', icon: 'grid', tone: '#a66bff' },
  { id: 'light', name: 'Свет', icon: 'bulb', tone: '#ffb340' },
  { id: 'climate', name: 'Климат', icon: 'thermometer', tone: '#38bdf8' },
  { id: 'media', name: 'Медиа', icon: 'speaker', tone: '#b45cff' },
  { id: 'sensors', name: 'Датчики', icon: 'sensor', tone: '#2dd4bf' },
  { id: 'power', name: 'Розетки', icon: 'plug', tone: '#35d07f' },
  { id: 'security', name: 'Безопасность', icon: 'shield', tone: '#4f8cff' },
  { id: 'other', name: 'Другое', icon: 'grid', tone: '#8b8b98' },
];
function visualFor(entity, kind = 'device') {
  const type = String(entity?.type || '');
  const name = String(entity?.name || '').toLowerCase();
  if (kind === 'group') return { icon: 'bulb', tone: '#ffb340' };
  if (type.includes('light') || /ламп|люстр|торшер|свет|бра/.test(name)) return { icon: 'bulb', tone: '#ffb340' };
  if (type.includes('smart_speaker') || /станци|колонк|алиса/.test(name)) return { icon: 'speaker', tone: '#a66bff' };
  if (type.includes('tv') || /телевиз/.test(name)) return { icon: 'tv', tone: '#4f8cff' };
  if (type.includes('thermostat.ac') || /кондицион/.test(name)) return { icon: 'snow', tone: '#38bdf8' };
  if (type.includes('thermostat') || /термостат|обогрев/.test(name)) return { icon: 'thermometer', tone: '#ff7a59' };
  if (type.includes('humidifier') || /увлажн/.test(name)) return { icon: 'droplet', tone: '#2dd4bf' };
  if (type.includes('fan') || /вентилят/.test(name)) return { icon: 'fan', tone: '#38bdf8' };
  if (type.includes('vacuum') || /пылесос/.test(name)) return { icon: 'vacuum', tone: '#8b5cf6' };
  if (type.includes('kettle') || /чайник/.test(name)) return { icon: 'kettle', tone: '#ff6b9d' };
  if (type.includes('curtain') || /штор/.test(name)) return { icon: 'curtain', tone: '#f59e0b' };
  if (type.includes('camera') || /камер/.test(name)) return { icon: 'camera', tone: '#4f8cff' };
  if (type.includes('lock') || /замок/.test(name)) return { icon: 'lock', tone: '#35d07f' };
  if (type.includes('socket') || /розет/.test(name)) return { icon: 'plug', tone: '#35d07f' };
  if (type.includes('switch') || /выключател/.test(name)) return { icon: 'zap', tone: '#ffb340' };
  if (type.includes('washing') || /стирал/.test(name)) return { icon: 'washer', tone: '#38bdf8' };
  if (type.includes('refrigerator') || /холодил/.test(name)) return { icon: 'fridge', tone: '#60a5fa' };
  if (type.includes('coffee') || /кофе/.test(name)) return { icon: 'coffee', tone: '#d97706' };
  if (type.includes('sensor') || /датчик/.test(name)) return { icon: 'sensor', tone: '#2dd4bf' };
  return { icon: 'grid', tone: '#8b8b98' };
}
function roomVisual(room) {
  const name = String(room?.name || '').toLowerCase();
  if (/гостин|зал/.test(name)) return { icon: 'sofa', tone: '#a66bff' };
  if (/спальн|детск/.test(name)) return { icon: 'bed', tone: '#4f8cff' };
  if (/кухн/.test(name)) return { icon: 'coffee', tone: '#ff7a59' };
  if (/ванн|туалет|сануз/.test(name)) return { icon: 'bath', tone: '#2dd4bf' };
  if (/кабинет|офис|рабоч/.test(name)) return { icon: 'desk', tone: '#38bdf8' };
  if (/прихож|коридор|холл/.test(name)) return { icon: 'door', tone: '#ffb340' };
  if (/балкон|терас|сад|дача/.test(name)) return { icon: 'leaf', tone: '#35d07f' };
  return { icon: 'home', tone: '#8b5cf6' };
}
function scenarioVisual(scenario) {
  const name = String(scenario?.name || '').toLowerCase();
  if (/утр|подъ[её]м|будильник/.test(name)) return { icon: 'sun', tone: '#ffb340' };
  if (/вечер|ноч|сон|спать/.test(name)) return { icon: 'moon', tone: '#7c4dff' };
  if (/уход|ухожу|никого|охрана/.test(name)) return { icon: 'shield', tone: '#4f8cff' };
  if (/кино|фильм|музык/.test(name)) return { icon: 'music', tone: '#ff6b9d' };
  if (/убор|пылесос|чист/.test(name)) return { icon: 'vacuum', tone: '#2dd4bf' };
  if (/свет|ламп/.test(name)) return { icon: 'bulb', tone: '#ffb340' };
  if (/дом|приш[её]л|вернул/.test(name)) return { icon: 'heart', tone: '#ff6b6b' };
  return { icon: 'sparkles', tone: '#a66bff' };
}

const INSTANCE_LABELS = {
  brightness: 'Яркость', temperature: 'Температура', humidity: 'Влажность', volume: 'Громкость',
  channel: 'Канал', fan_speed: 'Скорость вентилятора', thermostat: 'Режим термостата', program: 'Программа',
  input_source: 'Источник', cleanup_mode: 'Режим уборки', tea_mode: 'Режим чая', work_speed: 'Скорость работы',
  oscillation: 'Поворот', mute: 'Без звука', pause: 'Пауза', backlight: 'Подсветка', controls_locked: 'Блокировка кнопок',
  keep_warm: 'Подогрев', ionization: 'Ионизация', open: 'Открытие', swing: 'Качание жалюзи', heat: 'Нагрев',
  clean: 'Уборка', dry: 'Сушка', child_lock: 'Защита от детей', night_mode: 'Ночной режим', auto_mode: 'Авторежим',
};
function instanceLabel(instance) {
  return INSTANCE_LABELS[instance] || String(instance || 'Параметр').replaceAll('_', ' ').replace(/^./, (c) => c.toUpperCase());
}
const MODE_LABELS = {
  auto: 'Авто', cool: 'Охлаждение', heat: 'Обогрев', dry: 'Осушение', fan_only: 'Вентиляция', eco: 'Эко',
  turbo: 'Турбо', quiet: 'Тихий', low: 'Низкий', medium: 'Средний', high: 'Высокий', min: 'Минимум',
  max: 'Максимум', normal: 'Обычный', express: 'Экспресс', sleep: 'Сон', manual: 'Вручную',
  one: 'Первый', two: 'Второй', three: 'Третий', four: 'Четвёртый', five: 'Пятый',
};
function modeLabel(mode) {
  return MODE_LABELS[mode] || String(mode || '').replaceAll('_', ' ').replace(/^./, (c) => c.toUpperCase());
}
const PROPERTY_LABELS = {
  temperature: 'Температура', humidity: 'Влажность', pressure: 'Давление', battery_level: 'Батарея',
  power: 'Мощность', voltage: 'Напряжение', amperage: 'Ток', illumination: 'Освещённость',
  water_level: 'Уровень воды', food_level: 'Уровень корма', co2_level: 'CO₂', pm1_density: 'PM1',
  pm2_5_density: 'PM2.5', pm10_density: 'PM10', tvoc_concentration: 'TVOC', electricity_meter: 'Счётчик электроэнергии',
  gas_meter: 'Счётчик газа', water_meter: 'Счётчик воды', motion: 'Движение', open: 'Открытие',
  button: 'Кнопка', vibration: 'Вибрация', water_leak: 'Протечка', smoke: 'Дым', gas: 'Газ',
};
function propertyLabel(instance) { return PROPERTY_LABELS[instance] || instanceLabel(instance); }
function unitSuffix(unit) {
  return {
    'unit.temperature.celsius': '°C', 'unit.percent': '%', 'unit.pressure.mmhg': ' мм рт. ст.',
    'unit.pressure.atm': ' атм', 'unit.pressure.pascal': ' Па', 'unit.watt': ' Вт', 'unit.kilowatt': ' кВт',
    'unit.volt': ' В', 'unit.ampere': ' А', 'unit.illumination.lux': ' лк', 'unit.density.mcg_m3': ' мкг/м³',
    'unit.concentration.ppm': ' ppm',
  }[unit] || '';
}
function eventLabel(instance, value) {
  const map = {
    motion: { detected: 'Есть движение', not_detected: 'Движения нет' },
    open: { opened: 'Открыто', closed: 'Закрыто' },
    water_leak: { leak: 'Обнаружена протечка', dry: 'Сухо' },
    smoke: { detected: 'Обнаружен дым', not_detected: 'Дыма нет' },
    gas: { detected: 'Обнаружен газ', not_detected: 'Газа нет' },
    vibration: { tilt: 'Наклон', fall: 'Падение', vibration: 'Вибрация' },
    button: { click: 'Нажатие', double_click: 'Двойное нажатие', long_press: 'Долгое нажатие' },
  };
  return map[instance]?.[value] || modeLabel(value);
}
function propertyText(prop) {
  const instance = prop?.state?.instance || prop?.parameters?.instance || '';
  const value = prop?.state?.value;
  if (value === undefined || value === null) return '';
  if (typeof value === 'number') return `${formatNumber(value)}${unitSuffix(prop?.parameters?.unit)}`;
  if (typeof value === 'boolean') return value ? 'Да' : 'Нет';
  return eventLabel(instance, value);
}
function propertySummary(entity) {
  return (entity?.properties || [])
    .map((prop) => {
      const instance = prop.state?.instance || prop.parameters?.instance;
      const text = propertyText(prop);
      return text ? `${propertyLabel(instance)} ${text}` : '';
    })
    .filter(Boolean)
    .slice(0, 2)
    .join(' · ');
}
function rangeText(entity, instance) {
  const cap = capability(entity, 'devices.capabilities.range', instance);
  const value = capValue(cap);
  if (typeof value !== 'number') return '';
  return `${formatNumber(value)}${unitSuffix(cap.parameters?.unit) || (instance === 'brightness' || instance === 'volume' || instance === 'open' ? '%' : '')}`;
}
function statusText(entity, kind = 'device') {
  if (kind === 'device' && !isOnline(entity)) return 'Не в сети';
  const on = isOn(entity);
  const bits = [];
  if (on !== null) bits.push(on ? 'Включено' : 'Выключено');
  const brightness = rangeText(entity, 'brightness');
  if (brightness && on) bits.push(`яркость ${brightness}`);
  const temperature = rangeText(entity, 'temperature');
  if (temperature && categoryOf(entity) === 'climate') bits.push(temperature);
  const open = rangeText(entity, 'open');
  if (open) bits.push(`открыто на ${open}`);
  if (!bits.length) {
    const props = propertySummary(entity);
    if (props) return props;
    return kind === 'group' ? `${entity.devices?.length || 0} ${plural(entity.devices?.length || 0, ['устройство', 'устройства', 'устройств'])}` : 'Готово к управлению';
  }
  return bits.join(' · ');
}
function metaText(entity, kind = 'device') {
  const room = kind === 'device' ? roomById(entity.room)?.name : '';
  const props = propertySummary(entity);
  return [room, typeLabel(entity, kind), props].filter(Boolean).join(' · ');
}
function favoriteKey(kind, id) { return `${kind}:${id}`; }
function isFavorite(kind, id) { return (state.settings.favorites || []).includes(favoriteKey(kind, id)); }

function cleanError(message) {
  return String(message || '')
    .replace(/^Error invoking remote method '[^']+':\s*(Error:\s*)?/, '')
    .replace(/^Error:\s*/, '');
}
function toast(message, type = 'success') {
  message = cleanError(message);
  const el = document.createElement('div');
  el.className = `toast toast--${type}`;
  el.innerHTML = `${icon(type === 'error' ? 'alert' : 'check')}<span>${escapeHtml(message)}</span>`;
  $('#toastStack').append(el);
  setTimeout(() => {
    el.classList.add('is-leaving');
    setTimeout(() => el.remove(), 300);
  }, type === 'error' ? 5200 : 3200);
}

function updateShell() {
  const household = currentHousehold();
  $('#householdName').textContent = state.home ? household.name : 'Мой дом';
  $('#navDeviceCount').textContent = state.home ? String(devices().length) : '';
  $('#navScenarioCount').textContent = state.home ? String(scenarios().filter((s) => s.is_active).length) : '';
  $('#navRoomCount').textContent = state.home ? String(rooms().length) : '';
  $$('.side-nav__item[data-view]').forEach((button) => button.classList.toggle('is-active', button.dataset.view === state.view));
  const pill = $('#connectionPill');
  pill.className = `connection-pill ${state.signedIn ? 'is-online' : ''}`;
  pill.querySelector('span').textContent = state.signedIn ? 'Яндекс подключён' : 'Не подключено';
  const updateBadge = $('#updateBadge');
  if (updateBadge) updateBadge.textContent = state.update ? state.update.version : '';
  const updateLabel = $('#updateButtonLabel');
  if (updateLabel) updateLabel.textContent = state.update ? `Обновить до ${state.update.version}` : 'Проверить обновления';
  $('#accountChip').innerHTML = state.signedIn
    ? `<strong>Аккаунт Яндекса</strong>${state.lastUpdated ? `Обновлено в ${state.lastUpdated.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}` : 'Устройства загружаются'}`
    : '<strong>Вход через OAuth</strong>Без кодов и ручных настроек.';
  $('#refreshButton').classList.toggle('is-spinning', state.loading);
}

function switchHtml(entity, kind, large = false) {
  const on = isOn(entity);
  if (on === null) {
    if (!capability(entity, 'devices.capabilities.on_off', 'on')) return '';
    const disabled = kind === 'device' && !isOnline(entity);
    return `<span class="power-pair">
      <button class="button button--glass button--small" type="button" data-action="power-on" data-kind="${kind}" data-id="${escapeHtml(entity.id)}" ${disabled ? 'disabled' : ''}>Включить</button>
      <button class="button button--glass button--small" type="button" data-action="power-off" data-kind="${kind}" data-id="${escapeHtml(entity.id)}" ${disabled ? 'disabled' : ''}>Выключить</button>
    </span>`;
  }
  const disabled = kind === 'device' && !isOnline(entity);
  return `<button class="switch ${large ? 'switch--large' : ''} ${on ? 'is-on' : ''}" type="button" data-action="toggle-power" data-kind="${kind}" data-id="${escapeHtml(entity.id)}" aria-label="${on ? 'Выключить' : 'Включить'} ${escapeHtml(entity.name)}" aria-pressed="${on}" ${disabled ? 'disabled' : ''}></button>`;
}

function entityCard(entity, kind = 'device') {
  const visual = visualFor(entity, kind);
  const on = isOn(entity) === true;
  const offline = kind === 'device' && !isOnline(entity);
  const favorite = isFavorite(kind, entity.id);
  return `
    <article class="device-card glass ${on ? 'is-on' : ''} ${offline ? 'is-offline' : ''}" style="--tone:${visual.tone}" data-action="open-detail" data-kind="${kind}" data-id="${escapeHtml(entity.id)}" tabindex="0" role="button" aria-label="Открыть ${escapeHtml(entity.name)}">
      <div class="device-card__top">
        <div class="device-icon">${icon(visual.icon)}</div>
        ${switchHtml(entity, kind)}
      </div>
      <h3>${escapeHtml(entity.name || 'Без названия')}</h3>
      <div class="device-card__meta">${escapeHtml(metaText(entity, kind))}</div>
      <div class="device-card__status"><i></i><span>${escapeHtml(statusText(entity, kind))}</span></div>
      <button class="device-card__favorite ${favorite ? 'is-favorite' : ''}" type="button" data-action="toggle-favorite" data-kind="${kind}" data-id="${escapeHtml(entity.id)}" aria-label="${favorite ? 'Убрать из избранного' : 'Добавить в избранное'}">${icon('star')}</button>
    </article>`;
}

function scenarioCard(scenario) {
  const visual = scenarioVisual(scenario);
  const running = state.runningScenarios.has(scenario.id);
  return `
    <button class="scenario-card glass ${running ? 'is-running' : ''}" style="--tone:${visual.tone}" type="button" data-action="run-scenario" data-id="${escapeHtml(scenario.id)}" ${!scenario.is_active || running ? 'disabled' : ''}>
      <span class="scenario-card__glow"></span>
      <span class="scenario-card__icon">${icon(running ? 'refresh' : visual.icon)}</span>
      <strong>${escapeHtml(scenario.name)}</strong>
      <span>${running ? 'Запускаю…' : scenario.is_active ? 'Нажмите, чтобы запустить' : 'Сценарий выключен в Яндексе'}</span>
    </button>`;
}

function roomChips() {
  const all = [{ id: 'all', name: 'Все', count: devices().length }, ...rooms().map((room) => ({
    id: room.id,
    name: room.name,
    count: devices().filter((device) => device.room === room.id).length,
  }))];
  const noRoom = devices().filter((device) => !device.room || !roomById(device.room)).length;
  if (noRoom) all.push({ id: 'none', name: 'Без комнаты', count: noRoom });
  return `<div class="chip-row" role="tablist" aria-label="Комнаты">${all.map((room) => `
    <button class="chip ${state.roomId === room.id ? 'is-active' : ''}" type="button" data-action="select-room" data-id="${escapeHtml(room.id)}">${escapeHtml(room.name)}<span class="chip__count">${room.count}</span></button>`).join('')}</div>`;
}
function categoryChips() {
  return `<div class="chip-row" aria-label="Категории">${CATEGORIES.map((category) => {
    const count = category.id === 'all' ? devices().length : devices().filter((device) => categoryOf(device) === category.id).length;
    if (!count && category.id !== 'all') return '';
    return `<button class="chip ${state.category === category.id ? 'is-active' : ''}" type="button" data-action="select-category" data-id="${category.id}">${icon(category.icon)}${category.name}<span class="chip__count">${count}</span></button>`;
  }).join('')}</div>`;
}
function filteredDevices() {
  let list = devices();
  if (state.roomId === 'none') list = list.filter((device) => !device.room || !roomById(device.room));
  else if (state.roomId !== 'all') list = list.filter((device) => device.room === state.roomId);
  if (state.category !== 'all') list = list.filter((device) => categoryOf(device) === state.category);
  if (state.query) {
    const q = state.query.toLowerCase();
    list = list.filter((device) => [device.name, ...(device.aliases || []), roomById(device.room)?.name, typeLabel(device)].join(' ').toLowerCase().includes(q));
  }
  return [...list].sort((a, b) => {
    const fav = Number(isFavorite('device', b.id)) - Number(isFavorite('device', a.id));
    if (fav) return fav;
    const on = Number(isOn(b) === true) - Number(isOn(a) === true);
    if (on) return on;
    return String(a.name).localeCompare(String(b.name), 'ru');
  });
}
function filteredGroups() {
  let list = groups();
  if (state.category !== 'all') list = list.filter((group) => categoryOf(group) === state.category);
  if (state.query) {
    const q = state.query.toLowerCase();
    list = list.filter((group) => [group.name, ...(group.aliases || [])].join(' ').toLowerCase().includes(q));
  }
  return list;
}
function filteredScenarios() {
  if (!state.query) return scenarios();
  const q = state.query.toLowerCase();
  return scenarios().filter((scenario) => scenario.name.toLowerCase().includes(q));
}
function greeting() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'Доброе утро';
  if (hour >= 12 && hour < 18) return 'Добрый день';
  if (hour >= 18 && hour < 23) return 'Добрый вечер';
  return 'Доброй ночи';
}
function firstProperty(instance) {
  for (const device of devices()) {
    if (!/sensor/i.test(device.type || '')) continue;
    const value = propertyValue(device, instance);
    if (typeof value === 'number') return value;
  }
  return null;
}
function summaryCards() {
  const active = devices().filter((device) => isOn(device) === true).length;
  const lights = devices().filter((device) => categoryOf(device) === 'light');
  const lightsOn = lights.filter((device) => isOn(device) === true).length;
  const temp = firstProperty('temperature');
  const humidity = firstProperty('humidity');
  const offline = devices().filter((device) => !isOnline(device)).length;
  const cards = [
    { icon: 'bulb', tone: '#ffb340', title: 'Свет', text: lights.length ? `${lightsOn} из ${lights.length} включено` : 'Ламп пока нет', category: 'light' },
    { icon: 'thermometer', tone: '#38bdf8', title: temp === null ? 'Климат' : `${formatNumber(temp)}°C дома`, text: humidity === null ? 'Датчики климата' : `Влажность ${formatNumber(humidity)}%`, category: 'climate' },
    { icon: 'zap', tone: '#35d07f', title: `${active} ${plural(active, ['устройство работает', 'устройства работают', 'устройств работают'])}`, text: offline ? `${offline} не в сети` : 'Устройства на связи', category: 'all' },
    { icon: 'sparkles', tone: '#a66bff', title: 'Сценарии', text: `${scenarios().filter((s) => s.is_active).length} готовы к запуску`, view: 'scenarios' },
  ];
  return `<div class="summary-grid">${cards.map((card) => `
    <button class="summary-card glass" style="--tone:${card.tone}" type="button" data-action="summary" data-category="${card.category || ''}" data-view-target="${card.view || ''}">
      <span class="summary-card__icon">${icon(card.icon)}</span>
      <strong>${escapeHtml(card.title)}</strong><span>${escapeHtml(card.text)}</span>
    </button>`).join('')}</div>`;
}

function renderLogin() {
  content.innerHTML = `
    <div class="login-layout page-enter">
      <section class="login-copy glass">
        
        <h1>Ваш дом —<br><em>как на ладони</em></h1>
        <p>Комнаты, лампы, климат, розетки и сценарии из «Дома с Алисой» — в большом удобном окне для ПК. Интерфейс повторяет логику приложения Яндекса, а Liquid Glass добавляет глубину, блики и мягкое преломление света.</p>
        <div class="login-points">
          <div class="login-point">${icon('home')}<strong>По комнатам</strong><span>Гостиная, спальня, кухня и все остальные места дома.</span></div>
          <div class="login-point">${icon('sliders')}<strong>Полное управление</strong><span>Яркость, цвет, температура, режимы и сценарии.</span></div>
          <div class="login-point">${icon('shield')}<strong>Без кодов</strong><span>Вход только через официальный OAuth Яндекса.</span></div>
        </div>
      </section>
      <section class="login-panel glass glass--deep">
        <div class="login-panel__orb" aria-hidden="true"></div>
        <h2>Войти в аккаунт</h2>
        <p>Откроется официальная страница Яндекса. Войдите в свой аккаунт и разрешите доступ к умному дому — приложение само получит разрешение. Никакой код копировать и вставлять не нужно.</p>
        <button class="button button--primary" id="loginButton" type="button">${icon('shield')}Войти через Яндекс OAuth</button>
        <div class="login-note">${icon('check')}<span>Пароль вводится только на странице Яндекса и не попадает в приложение. Разрешение хранится зашифрованно на этом компьютере.</span></div>
      </section>
    </div>`;
  $('#loginButton').addEventListener('click', login);
}

function renderLoading() {
  content.innerHTML = `
    <div class="page-enter">
      <section class="hero glass"><div class="hero__copy"><h1>Загружаю<br><em>ваш дом</em></h1><p>Получаю комнаты, устройства и сценарии из аккаунта.</p></div><div class="hero__visual"></div></section>
      <div class="section"><div class="skeleton-grid">${'<div class="skeleton glass"></div>'.repeat(8)}</div></div>
    </div>`;
}

function renderHome() {
  const active = devices().filter((device) => isOn(device) === true).length;
  const temp = firstProperty('temperature');
  const humidity = firstProperty('humidity');
  const favoriteEntities = [
    ...groups().filter((group) => isFavorite('group', group.id)).map((group) => ({ entity: group, kind: 'group' })),
    ...devices().filter((device) => isFavorite('device', device.id)).map((device) => ({ entity: device, kind: 'device' })),
  ];
  const list = filteredDevices();
  content.innerHTML = `
    <div class="page-enter">
      <section class="hero glass">
        <div class="hero__copy">
          <h1>${greeting()}</h1>
          <p>${active ? `Сейчас работает ${active} ${plural(active, ['устройство', 'устройства', 'устройств'])}.` : 'Сейчас всё выключено.'} ${temp !== null ? `Дома ${formatNumber(temp)}°C${humidity !== null ? `, влажность ${formatNumber(humidity)}%` : ''}.` : 'Выберите комнату или запустите сценарий.'}</p>
          <div class="hero__actions">
            <button class="button button--primary" type="button" data-action="go-view" data-id="scenarios">${icon('sparkles')}Сценарии</button>
            <button class="button button--glass" type="button" data-action="go-view" data-id="devices">${icon('grid')}Все устройства</button>
          </div>
        </div>
        <div class="hero__visual" aria-hidden="true">
          <svg class="hero__house" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.92)" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
  <path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /></svg>
          <div class="hero__stat hero__stat--temp"><strong>${temp === null ? '—' : `${formatNumber(temp)}°C`}</strong><span>температура дома</span></div>
          <div class="hero__stat hero__stat--on"><strong>${active}</strong><span>включено сейчас</span></div>
        </div>
      </section>
      ${summaryCards()}
      ${scenarios().length ? `<section class="section"><div class="section__head"><div><h2>Сценарии</h2><p>Запуск в одно нажатие, как в приложении «Дом с Алисой»</p></div><button class="section__link" type="button" data-action="go-view" data-id="scenarios">Все сценарии</button></div><div class="scenario-row">${scenarios().slice(0, 4).map(scenarioCard).join('')}</div></section>` : ''}
      ${favoriteEntities.length ? `<section class="section"><div class="section__head"><div><h2>Избранное</h2><p>То, чем вы пользуетесь чаще всего</p></div></div><div class="device-grid">${favoriteEntities.map(({ entity, kind }) => entityCard(entity, kind)).join('')}</div></section>` : ''}
      <section class="section">
        <div class="section__head"><div><h2>Устройства</h2><p>Выберите комнату или откройте карточку для подробного управления</p></div><button class="section__link" type="button" data-action="go-view" data-id="devices">Все устройства</button></div>
        ${roomChips()}
        ${list.length ? `<div class="device-grid">${list.slice(0, 12).map((device) => entityCard(device)).join('')}</div>` : emptyDevices()}
      </section>
    </div>`;
}

function emptyDevices() {
  return `<div class="empty-state glass"><div><div class="empty-state__icon">${icon('search')}</div><h2>Ничего не нашлось</h2><p>Попробуйте другую комнату, категорию или запрос. Новые устройства добавляются в мобильном приложении «Дом с Алисой» — после этого нажмите обновление здесь.</p><button class="button button--glass" type="button" data-action="clear-filters">Сбросить фильтры</button></div></div>`;
}

function renderDevices() {
  const list = filteredDevices();
  const groupList = state.roomId === 'all' ? filteredGroups() : [];
  content.innerHTML = `
    <div class="page-enter">
      <section class="section" style="margin-top:4px">
        <div class="section__head"><div><h2 style="font-size:34px">Устройства</h2><p>${devices().length} ${plural(devices().length, ['устройство', 'устройства', 'устройств'])} · ${groups().length} ${plural(groups().length, ['группа', 'группы', 'групп'])}</p></div></div>
        ${roomChips()}${categoryChips()}
        ${groupList.length ? `<div class="section__head" style="margin-top:18px"><div><h2 style="font-size:21px">Группы</h2><p>Несколько устройств управляются вместе</p></div></div><div class="device-grid">${groupList.map((group) => entityCard(group, 'group')).join('')}</div>` : ''}
        <div class="section__head" style="margin-top:22px"><div><h2 style="font-size:21px">${state.roomId === 'all' ? 'Все устройства' : escapeHtml(roomById(state.roomId)?.name || 'Без комнаты')}</h2><p>${list.length} ${plural(list.length, ['устройство', 'устройства', 'устройств'])}</p></div></div>
        ${list.length ? `<div class="device-grid">${list.map((device) => entityCard(device)).join('')}</div>` : emptyDevices()}
      </section>
    </div>`;
}

function renderScenarios() {
  const list = filteredScenarios();
  content.innerHTML = `
    <div class="page-enter">
      <section class="hero glass" style="min-height:210px">
        <div class="hero__copy"><h1 style="font-size:clamp(36px,4vw,54px)">Сценарии</h1><p>Сценарии создаются и редактируются в приложении «Дом с Алисой», а здесь их можно запускать с компьютера в одно нажатие.</p></div>
        <div class="hero__visual"><div class="hero__stat hero__stat--temp"><strong>${list.filter((s) => s.is_active).length}</strong><span>активных сценариев</span></div><div class="hero__stat hero__stat--on"><strong>${list.length}</strong><span>всего</span></div></div>
      </section>
      <section class="section">
        ${list.length ? `<div class="scenario-row">${list.map(scenarioCard).join('')}</div>` : `<div class="empty-state glass"><div><div class="empty-state__icon">${icon('sparkles')}</div><h2>Сценариев пока нет</h2><p>Создайте первый сценарий в мобильном приложении «Дом с Алисой», затем обновите список здесь.</p></div></div>`}
      </section>
    </div>`;
}

function renderRooms() {
  const list = filteredDevices();
  content.innerHTML = `
    <div class="page-enter">
      <section class="section" style="margin-top:4px">
        <div class="section__head"><div><h2 style="font-size:34px">Комнаты</h2><p>Дом организован так же, как в приложении Яндекса</p></div></div>
        <div class="room-grid">
          ${rooms().map((room) => {
            const roomDevices = devices().filter((device) => device.room === room.id);
            const active = roomDevices.filter((device) => isOn(device) === true).length;
            const visual = roomVisual(room);
            return `<button class="room-card glass" style="--tone:${visual.tone}" type="button" data-action="open-room" data-id="${escapeHtml(room.id)}"><span class="room-card__icon">${icon(visual.icon)}</span><strong>${escapeHtml(room.name)}</strong><span>${roomDevices.length} ${plural(roomDevices.length, ['устройство', 'устройства', 'устройств'])}${active ? ` · включено: ${active}` : ' · всё выключено'}</span></button>`;
          }).join('')}
        </div>
      </section>
      <section class="section">
        <div class="section__head"><div><h2>${state.roomId === 'all' ? 'Все устройства' : escapeHtml(roomById(state.roomId)?.name || 'Без комнаты')}</h2><p>Нажмите карточку, чтобы открыть подробное управление</p></div></div>
        ${roomChips()}
        ${list.length ? `<div class="device-grid">${list.map((device) => entityCard(device)).join('')}</div>` : emptyDevices()}
      </section>
    </div>`;
}

function renderSearch() {
  const deviceList = filteredDevices();
  const groupList = filteredGroups();
  const scenarioList = filteredScenarios();
  content.innerHTML = `
    <div class="page-enter">
      <section class="section" style="margin-top:4px">
        <div class="section__head"><div><h2 style="font-size:34px">Поиск</h2><p>По запросу «${escapeHtml(state.query)}»</p></div><button class="section__link" type="button" data-action="clear-search">Очистить</button></div>
        ${scenarioList.length ? `<div class="section__head"><div><h2 style="font-size:21px">Сценарии</h2></div></div><div class="scenario-row">${scenarioList.map(scenarioCard).join('')}</div>` : ''}
        ${(deviceList.length || groupList.length) ? `<div class="section__head" style="margin-top:24px"><div><h2 style="font-size:21px">Устройства и группы</h2></div></div><div class="device-grid">${groupList.map((group) => entityCard(group, 'group')).join('')}${deviceList.map((device) => entityCard(device)).join('')}</div>` : ''}
        ${!scenarioList.length && !deviceList.length && !groupList.length ? emptyDevices() : ''}
      </section>
    </div>`;
}

function segmented(setting, options) {
  return `<div class="segmented" role="group">${options.map(([value, label]) => `
    <button class="${String(state.settings[setting]) === String(value) ? 'is-active' : ''}" type="button" data-action="setting-segment" data-setting="${setting}" data-value="${escapeHtml(value)}">${escapeHtml(label)}</button>`).join('')}</div>`;
}
function settingSwitch(setting) {
  const on = Boolean(state.settings[setting]);
  return `<button class="switch ${on ? 'is-on' : ''}" type="button" data-action="setting-toggle" data-setting="${setting}" aria-pressed="${on}" aria-label="Переключить настройку"></button>`;
}
function renderSettings() {
  const s = state.settings;
  content.innerHTML = `
    <div class="page-enter">
      <section class="section" style="margin-top:4px">
        <div class="section__head"><div><h2 style="font-size:34px">Настройки</h2><p>Внешний вид, Liquid Glass и поведение приложения</p></div></div>
        <div class="settings-layout">
          <div>
            <section class="settings-card glass">
              <h2>Оформление</h2><p>Тёмная тема ближе к вечернему дому, светлая — к дневному приложению Яндекса.</p>
              <div class="setting-row"><div><strong>Тема</strong><span>Цвет интерфейса и стеклянных поверхностей.</span></div>${segmented('theme', [['dark', 'Тёмная'], ['light', 'Светлая']])}</div>
              <div class="setting-row"><div><strong>Фон дома</strong><span>Свет комнаты за стеклянными карточками.</span></div>${segmented('background', [['aurora', 'Аврора'], ['warm', 'Тёплый'], ['graphite', 'Графит']])}</div>
              <div class="setting-row"><div><strong>Сила Liquid Glass</strong><span>Прозрачность, размытие и глубина преломления.</span></div><label class="glass-range"><input id="glassRange" type="range" min="35" max="100" step="1" value="${escapeHtml(s.glass ?? 78)}" style="--fill:${escapeHtml(s.glass ?? 78)}%"><output id="glassOutput">${escapeHtml(s.glass ?? 78)}%</output></label></div>
              <div class="setting-row"><div><strong>Компактные карточки</strong><span>Больше устройств помещается на экране.</span></div>${settingSwitch('compact')}</div>
              <div class="setting-row"><div><strong>Уменьшить движение</strong><span>Отключает пружинные и фоновые анимации.</span></div>${settingSwitch('reduceMotion')}</div>
            </section>
            <section class="settings-card glass">
              <h2>Приложение</h2><p>Настройки только для этого компьютера.</p>
              <div class="setting-row"><div><strong>Обновлять состояния</strong><span>Проверять устройства каждые 30 секунд.</span></div>${settingSwitch('autoRefresh')}</div>
              <div class="setting-row"><div><strong>Закрывать в трей</strong><span>Приложение останется рядом и откроется по Ctrl + Alt + H.</span></div>${settingSwitch('closeToTray')}</div>
              <div class="setting-row"><div><strong>Запускать с Windows</strong><span>Тихо открывать умный дом после входа в систему.</span></div>${settingSwitch('autostart')}</div>
            </section>
          </div>
          <aside>
            <section class="settings-card glass">
              <h2>Аккаунт Яндекса</h2>
              <p>${state.signedIn ? 'Вход выполнен через официальный OAuth Яндекса. Код вручную не вводился и не хранится.' : 'Вход выполняется на официальной странице Яндекса через OAuth.'}</p>
              ${state.signedIn
                ? `<button class="button button--glass" style="width:100%" type="button" data-action="logout">${icon('x')}Выйти из аккаунта</button>`
                : `<button class="button button--primary" style="width:100%" type="button" data-action="login">${icon('shield')}Войти через Яндекс OAuth</button>`}
            </section>
            <section class="settings-card glass">
              <h2>Алиса</h2>
              <p>Свой помощник в приложении: голос и текст, память на этом компьютере, команды устройствам и сценариям. Открывается по Ctrl+Alt+A и из трея, работает, когда окно закрыто или свёрнуто. Для голоса и обычных вопросов нужен ваш ключ нейросети (Groq, OpenAI и совместимые) — хранится зашифрованно, команды дому работают и без ключа.</p>
              <div class="setting-row"><div><strong>Всегда на связи</strong><span>Автозапуск с Windows и закрытие в трей — Алиса отвечает всегда.</span></div>${settingSwitch('assistantAlways')}</div>
              <label class="custom-color" style="margin-top:12px"><span>Ключ</span><input id="aiKey" type="password" placeholder="${state.assistant?.hasKey ? 'Ключ сохранён — введите новый, чтобы заменить' : 'sk-…'}" style="flex:1;height:42px;padding:0 12px;border-radius:12px;color:var(--text)"></label>
              <label class="custom-color"><span>Адрес API</span><input id="aiBase" type="text" value="${escapeHtml(state.assistant?.baseUrl || 'https://api.groq.com/openai/v1')}" style="flex:1;height:42px;padding:0 12px;border-radius:12px;color:var(--text)"></label>
              <label class="custom-color"><span>Модель</span><input id="aiModel" type="text" value="${escapeHtml(state.assistant?.model || 'llama-3.3-70b-versatile')}" style="flex:1;height:42px;padding:0 12px;border-radius:12px;color:var(--text)"></label>
              <button class="button button--glass" style="width:100%;margin-top:10px" type="button" data-action="save-assistant">${icon('check')}Сохранить Алису</button>
              <button class="button button--primary" style="width:100%;margin-top:10px" type="button" data-action="open-assistant">${icon('sparkles')}Открыть Алису</button>
            </section>
            <section class="settings-card glass">
              <h2>Обновления приложения</h2>
              <p>${state.update ? `Доступна версия ${escapeHtml(state.update.version)}. Приложение скачает её с GitHub и обновится само.` : `Версия ${escapeHtml(state.bootstrap?.version || '1.2.0')}. Новые версии выходят на GitHub, приложение проверяет их при запуске.`}</p>
              ${state.update
                ? `<button class="button button--primary" style="width:100%" type="button" data-action="install-update">${icon('download')}Обновить до ${escapeHtml(state.update.version)}</button>`
                : `<button class="button button--glass" style="width:100%" type="button" data-action="check-update">${icon('refresh')}Проверить обновления</button>`}
              <p id="updateProgress" style="margin:12px 0 0"></p>
            </section>
            <section class="settings-card glass">
              <h2>Что умеет API</h2>
              <p>Управление устройствами, группами и запуск сценариев работают через официальный API умного дома Яндекса.</p>
              <p>Добавление устройств, редактирование комнат и сценариев, а также сброс к заводским настройкам Яндекс оставляет мобильному приложению «Дом с Алисой». Здесь нет фейковых кнопок для этих действий.</p>
              <p style="margin-bottom:0">Версия ${escapeHtml(state.bootstrap?.version || '1.2.0')} · открытый код на GitHub · неофициальный клиент для ПК</p>
            </section>
          </aside>
        </div>
      </section>
    </div>`;
  const range = $('#glassRange');
  range?.addEventListener('input', () => {
    $('#glassOutput').textContent = `${range.value}%`;
    range.style.setProperty('--fill', `${range.value}%`);
    state.settings.glass = Number(range.value);
    applySettings();
  });
  range?.addEventListener('change', () => saveSettings({ glass: Number(range.value) }));
}

function render() {
  updateShell();
  if (!state.signedIn) { renderLogin(); return; }
  if (!state.home) { renderLoading(); return; }
  if (state.query && state.view !== 'settings') renderSearch();
  else if (state.view === 'devices') renderDevices();
  else if (state.view === 'scenarios') renderScenarios();
  else if (state.view === 'rooms') renderRooms();
  else if (state.view === 'settings') renderSettings();
  else renderHome();
  updateShell();
}

function rgbToHex(rgb) {
  const value = clamp(Math.round(Number(rgb) || 0), 0, 0xffffff);
  return `#${value.toString(16).padStart(6, '0')}`;
}
function hexToRgb(hex) {
  return parseInt(String(hex).replace('#', ''), 16);
}
function hexToHsv(hex) {
  const rgb = hexToRgb(hex);
  const r = ((rgb >> 16) & 255) / 255; const g = ((rgb >> 8) & 255) / 255; const b = (rgb & 255) / 255;
  const max = Math.max(r, g, b); const min = Math.min(r, g, b); const delta = max - min;
  let h = 0;
  if (delta) {
    if (max === r) h = ((g - b) / delta) % 6;
    else if (max === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h: Math.round(h), s: Math.round(max ? (delta / max) * 100 : 0), v: Math.round(max * 100) };
}
function hsvToHex(hsv) {
  const h = (Number(hsv?.h) || 0) / 360; const s = (Number(hsv?.s) || 0) / 100; const v = (Number(hsv?.v) || 0) / 100;
  const i = Math.floor(h * 6); const f = h * 6 - i;
  const p = v * (1 - s); const q = v * (1 - f * s); const t = v * (1 - (1 - f) * s);
  const values = [[v,t,p],[q,v,p],[p,v,t],[p,q,v],[t,p,v],[v,p,q]][i % 6];
  return `#${values.map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('')}`;
}
function currentColorHex(cap) {
  if (capInstance(cap) === 'rgb' && typeof capValue(cap) === 'number') return rgbToHex(capValue(cap));
  if (capInstance(cap) === 'hsv' && capValue(cap)) return hsvToHex(capValue(cap));
  return '#ffb15c';
}
const COLOR_PALETTE = ['#ff3b30', '#ff7a00', '#ffb340', '#ffd60a', '#35d07f', '#2dd4bf', '#00c2ff', '#4f7cff', '#8b5cf6', '#ff4fa3', '#ffffff', '#ffd9a0'];
const SCENE_LABELS = {
  sunrise: 'Рассвет', sunset: 'Закат', movie: 'Кино', party: 'Вечеринка', romantic: 'Романтика',
  night: 'Ночь', reading: 'Чтение', focus: 'Фокус', relax: 'Отдых', candle: 'Свеча', fireplace: 'Камин',
  ocean: 'Океан', forest: 'Лес', rainbow: 'Радуга', alarm: 'Будильник',
};

function rangeControl(entity, kind, cap) {
  const instance = capInstance(cap);
  const params = cap.parameters || {};
  const range = params.range || {};
  const min = Number(range.min ?? 0);
  const max = Number(range.max ?? 100);
  const precision = Number(range.precision ?? 1);
  const value = typeof capValue(cap) === 'number' ? capValue(cap) : min;
  const unit = unitSuffix(params.unit) || (['brightness', 'volume', 'open', 'humidity'].includes(instance) ? '%' : instance === 'temperature' ? '°C' : '');
  const fill = max > min ? ((value - min) / (max - min)) * 100 : 0;
  const tone = instance === 'brightness' ? '#ffb340' : instance === 'temperature' ? '#ff7a59' : instance === 'volume' ? '#a66bff' : '#4f8cff';
  if (params.random_access === false) {
    return `<section class="control-block"><div class="control-block__head"><strong>${escapeHtml(instanceLabel(instance))}</strong><span>${formatNumber(value)}${escapeHtml(unit)}</span></div>
      <div class="detail-actions" style="margin-top:0">
        <button class="button button--glass" type="button" data-action="relative-range" data-kind="${kind}" data-id="${escapeHtml(entity.id)}" data-instance="${escapeHtml(instance)}" data-delta="${-precision}">${icon('minus')}Меньше</button>
        <button class="button button--glass" type="button" data-action="relative-range" data-kind="${kind}" data-id="${escapeHtml(entity.id)}" data-instance="${escapeHtml(instance)}" data-delta="${precision}">${icon('plus')}Больше</button>
      </div></section>`;
  }
  return `<section class="control-block">
    <div class="control-block__head"><strong>${escapeHtml(instanceLabel(instance))}</strong><span data-range-output>${formatNumber(value)}${escapeHtml(unit)}</span></div>
    <input type="range" min="${min}" max="${max}" step="${precision}" value="${value}" style="--fill:${fill}%;--range-color:${tone}"
      data-range-control data-kind="${kind}" data-id="${escapeHtml(entity.id)}" data-instance="${escapeHtml(instance)}" data-unit="${escapeHtml(unit)}"
      aria-label="${escapeHtml(instanceLabel(instance))}">
    <div class="control-block__head" style="margin:0;color:var(--faint);font-size:12px"><span>${formatNumber(min)}${escapeHtml(unit)}</span><span>${formatNumber(max)}${escapeHtml(unit)}</span></div>
  </section>`;
}

function colorControl(entity, kind, cap) {
  const params = cap.parameters || {};
  const current = currentColorHex(cap);
  const tempMin = Number(params.temperature_k?.min);
  const tempMax = Number(params.temperature_k?.max);
  const tempValue = capInstance(cap) === 'temperature_k' && typeof capValue(cap) === 'number' ? capValue(cap) : Math.round((tempMin + tempMax) / 2);
  const scenes = Array.isArray(params.color_scene?.scenes) ? params.color_scene.scenes : (Array.isArray(params.scenes) ? params.scenes : []);
  const hasColorModel = params.color_model === 'rgb' || params.color_model === 'hsv';
  return `<section class="control-block">
    <div class="control-block__head"><strong>Цвет света</strong><span>${icon('palette')} Liquid Glass</span></div>
    ${hasColorModel ? `<div class="color-palette">
      ${COLOR_PALETTE.map((color) => `<button class="color-dot ${color.toLowerCase() === current.toLowerCase() ? 'is-selected' : ''}" style="--dot:${color}" type="button" data-action="set-color" data-kind="${kind}" data-id="${escapeHtml(entity.id)}" data-color="${color}" aria-label="Цвет ${color}"></button>`).join('')}
    </div>
    <label class="custom-color"><input type="color" value="${current}" data-custom-color data-kind="${kind}" data-id="${escapeHtml(entity.id)}">Свой оттенок</label>` : ''}
    ${Number.isFinite(tempMin) && Number.isFinite(tempMax) && tempMax > tempMin ? `
      <div class="control-block__head" style="margin-top:20px"><strong>Тёплый — холодный</strong><span data-range-output>${formatNumber(tempValue)}K</span></div>
      <input class="temp-range" type="range" min="${tempMin}" max="${tempMax}" step="50" value="${tempValue}" style="--fill:${((tempValue - tempMin) / (tempMax - tempMin)) * 100}%"
        data-temp-control data-kind="${kind}" data-id="${escapeHtml(entity.id)}" aria-label="Цветовая температура">` : ''}
    ${scenes.length ? `<div class="control-block__head" style="margin-top:20px"><strong>Световые сцены</strong></div><div class="mode-chips">${scenes.map((scene) => {
      const id = typeof scene === 'string' ? scene : scene.id;
      return `<button class="mode-chip ${capInstance(cap) === 'scene' && capValue(cap) === id ? 'is-active' : ''}" type="button" data-action="set-scene" data-kind="${kind}" data-id="${escapeHtml(entity.id)}" data-scene="${escapeHtml(id)}">${escapeHtml(SCENE_LABELS[id] || modeLabel(id))}</button>`;
    }).join('')}</div>` : ''}
  </section>`;
}

function modeControl(entity, kind, cap) {
  const instance = capInstance(cap);
  const modes = (cap.parameters?.modes || []).map((mode) => typeof mode === 'string' ? mode : mode.value).filter(Boolean);
  if (!modes.length) return '';
  return `<section class="control-block"><div class="control-block__head"><strong>${escapeHtml(instanceLabel(instance))}</strong></div>
    <div class="mode-chips">${modes.map((mode) => `<button class="mode-chip ${capValue(cap) === mode ? 'is-active' : ''}" type="button" data-action="set-mode" data-kind="${kind}" data-id="${escapeHtml(entity.id)}" data-instance="${escapeHtml(instance)}" data-value="${escapeHtml(mode)}">${escapeHtml(modeLabel(mode))}</button>`).join('')}</div></section>`;
}

function togglesControl(entity, kind) {
  const toggles = (entity.capabilities || []).filter((cap) => cap.type === 'devices.capabilities.toggle');
  if (!toggles.length) return '';
  return `<section class="control-block"><div class="control-block__head"><strong>Дополнительно</strong></div>
    ${toggles.map((cap) => {
      const instance = capInstance(cap);
      const on = capValue(cap) === true;
      return `<div class="toggle-row"><div><strong>${escapeHtml(instanceLabel(instance))}</strong><span>${on ? 'Включено' : 'Выключено'}</span></div>
        <button class="switch ${on ? 'is-on' : ''}" type="button" data-action="set-toggle" data-kind="${kind}" data-id="${escapeHtml(entity.id)}" data-instance="${escapeHtml(instance)}" data-value="${String(!on)}" aria-pressed="${on}" aria-label="${escapeHtml(instanceLabel(instance))}"></button></div>`;
    }).join('')}</section>`;
}

function isSpeaker(entity) {
  return /smart_speaker/.test(entity?.type || '');
}
function stationLinkControl(entity) {
  if (!isSpeaker(entity)) return '';
  const linked = scenarios().filter((scenario) => /звон|радионян|позвон|связь|нян/i.test(scenario.name || ''));
  return `<section class="control-block">
    <div class="control-block__head"><strong>Связь</strong><span>${icon('phone')} звонки и радионяня</span></div>
    ${linked.length ? `<div class="detail-actions">${linked.map((scenario) => `
      <button class="button button--primary" type="button" data-action="run-scenario" data-id="${escapeHtml(scenario.id)}">${icon(/нян/i.test(scenario.name) ? 'baby' : 'phone')}${escapeHtml(scenario.name)}</button>`).join('')}
    </div>` : ''}
    <p style="margin:${linked.length ? '12px' : '0'} 0 0;color:var(--muted);font-size:12px;line-height:1.55">
      Яндекс не даёт сторонним приложениям звонить на станцию или включать радионяню напрямую — проверено, API отклоняет такие команды.
      Рабочий способ: в приложении «Дом с Алисой» на телефоне разрешите звонки и радионяню для станций, затем создайте сценарий
      с голосовой командой, например «позвони на Станцию Мини» или «включи радионяню на Станции Мини», и назовите его со словом
      «звонок» или «радионяня». Он появится здесь кнопкой и будет запускаться в одно нажатие, как и во вкладке «Сценарии».
    </p>
  </section>`;
}
function propertiesControl(entity) {
  const props = (entity.properties || []).filter((prop) => propertyText(prop));
  if (!props.length) return '';
  return `<section class="control-block"><div class="control-block__head"><strong>Показания</strong><span>сейчас</span></div>
    <div class="property-grid">${props.map((prop) => {
      const instance = prop.state?.instance || prop.parameters?.instance;
      return `<div class="property-card"><span>${escapeHtml(propertyLabel(instance))}</span><strong>${escapeHtml(propertyText(prop))}</strong></div>`;
    }).join('')}</div></section>`;
}

function renderDetail() {
  if (!state.detail) return;
  const { kind, id } = state.detail;
  const entity = entityByRef(kind, id);
  if (!entity) { closeDetail(); return; }
  const visual = visualFor(entity, kind);
  const on = isOn(entity);
  const colorCap = capability(entity, 'devices.capabilities.color_setting');
  const rangeCaps = (entity.capabilities || []).filter((cap) => cap.type === 'devices.capabilities.range');
  const modeCaps = (entity.capabilities || []).filter((cap) => cap.type === 'devices.capabilities.mode');
  const videoCap = capability(entity, 'devices.capabilities.video_stream');
  const aliases = (entity.aliases || []).filter(Boolean);
  const memberNames = kind === 'group' ? (entity.devices || []).map((deviceId) => deviceById(deviceId)?.name).filter(Boolean) : [];
  const lastUpdated = Math.max(0, ...(entity.capabilities || []).map((cap) => Number(cap.last_updated) || 0), ...(entity.properties || []).map((prop) => Number(prop.last_updated) || 0));
  detailSheet.innerHTML = `
    <div class="detail-head">
      <div class="device-icon detail-head__icon" style="--tone:${visual.tone}">${icon(visual.icon)}</div>
      <div><h2>${escapeHtml(entity.name || 'Без названия')}</h2><p>${escapeHtml(metaText(entity, kind))}</p></div>
      <button class="icon-button detail-close" type="button" data-action="close-detail" aria-label="Закрыть">${icon('x')}</button>
    </div>
    ${on !== null || capability(entity, 'devices.capabilities.on_off', 'on') ? `<section class="detail-power"><div><strong>${on === null ? 'Состояние не сообщается' : on ? 'Включено' : 'Выключено'}</strong><span>${escapeHtml(statusText(entity, kind))}</span></div>${switchHtml(entity, kind, true)}</section>` : ''}
    ${kind === 'device' && !isOnline(entity) ? `<section class="control-block"><div class="control-block__head"><strong>Устройство не в сети</strong><span>${icon('wifi')}</span></div><p style="margin:0;color:var(--muted);line-height:1.55">Проверьте питание и Wi‑Fi устройства. Когда оно появится в сети, обновите список.</p></section>` : ''}
    ${rangeCaps.map((cap) => rangeControl(entity, kind, cap)).join('')}
    ${colorCap ? colorControl(entity, kind, colorCap) : ''}
    ${modeCaps.map((cap) => modeControl(entity, kind, cap)).join('')}
    ${togglesControl(entity, kind)}
    ${videoCap ? `<section class="control-block"><div class="control-block__head"><strong>Видеопоток</strong><span>HLS</span></div><button class="button button--primary" style="width:100%" type="button" data-action="open-stream" data-id="${escapeHtml(entity.id)}">${icon('camera')}Получить ссылку на поток</button></section>` : ''}
    ${stationLinkControl(entity)}
    ${propertiesControl(entity)}
    <section class="control-block">
      <div class="control-block__head"><strong>Об устройстве</strong></div>
      <div class="toggle-row"><div><strong>Тип</strong><span>${escapeHtml(typeLabel(entity, kind))}</span></div></div>
      ${aliases.length ? `<div class="toggle-row"><div><strong>Другие названия</strong><span>${escapeHtml(aliases.join(', '))}</span></div></div>` : ''}
      ${memberNames.length ? `<div class="toggle-row"><div><strong>В группе</strong><span>${escapeHtml(memberNames.join(', '))}</span></div></div>` : ''}
      ${lastUpdated ? `<div class="toggle-row"><div><strong>Состояние обновлено</strong><span>${new Date(lastUpdated * 1000).toLocaleString('ru-RU')}</span></div></div>` : ''}
    </section>
    <div class="detail-actions">
      <button class="button button--glass" type="button" data-action="refresh-entity" data-kind="${kind}" data-id="${escapeHtml(entity.id)}">${icon('refresh')}Обновить</button>
      <button class="button button--glass" type="button" data-action="toggle-favorite" data-kind="${kind}" data-id="${escapeHtml(entity.id)}">${icon('star')}${isFavorite(kind, entity.id) ? 'В избранном' : 'В избранное'}</button>
    </div>
    ${kind === 'device' ? `<section class="danger-zone"><strong>Удалить из умного дома</strong><p>Устройство исчезнет из аккаунта Яндекса. Чтобы вернуть его, придётся подключать заново в мобильном приложении.</p><button class="button button--danger" type="button" data-action="delete-device" data-id="${escapeHtml(entity.id)}">${icon('trash')}Удалить устройство</button></section>` : ''}
  `;
}
function openDetail(kind, id) {
  state.detail = { kind, id };
  renderDetail();
  sheetBackdrop.hidden = false;
  detailSheet.classList.add('is-open');
  detailSheet.setAttribute('aria-hidden', 'false');
  detailSheet.scrollTop = 0;
}
function closeDetail() {
  state.detail = null;
  sheetBackdrop.hidden = true;
  detailSheet.classList.remove('is-open');
  detailSheet.setAttribute('aria-hidden', 'true');
}

function showModal(html) {
  modalContent.innerHTML = html;
  modalBackdrop.hidden = false;
  hydrateIcons(modalContent);
}
let modalResolve = null;
function closeModal() {
  modalBackdrop.hidden = true;
  modalContent.innerHTML = '';
  if (modalResolve) { const resolve = modalResolve; modalResolve = null; resolve(false); }
}
function confirmModal({ title, text, confirmText, danger = false }) {
  return new Promise((resolve) => {
    modalResolve = resolve;
    showModal(`<h2 id="modalTitle">${escapeHtml(title)}</h2><p>${escapeHtml(text)}</p>
      <div class="modal__actions"><button class="button button--glass" type="button" data-modal-cancel>Отмена</button>
      <button class="button ${danger ? 'button--danger' : 'button--primary'}" type="button" data-modal-confirm>${escapeHtml(confirmText)}</button></div>`);
    $('[data-modal-cancel]', modalContent).addEventListener('click', () => { closeModal(); });
    $('[data-modal-confirm]', modalContent).addEventListener('click', () => { modalResolve = null; closeModal(); resolve(true); });
  });
}

function setCapabilityState(entity, action) {
  let cap = (entity.capabilities || []).find((item) => item.type === action.type && capInstance(item) === action.instance)
    || (entity.capabilities || []).find((item) => item.type === action.type);
  if (!cap) {
    cap = { type: action.type, parameters: {}, state: {} };
    entity.capabilities = entity.capabilities || [];
    entity.capabilities.push(cap);
  }
  cap.state = cap.state || {};
  cap.state.instance = action.instance;
  if (action.relative && typeof cap.state.value === 'number' && typeof action.value === 'number') cap.state.value += action.value;
  else cap.state.value = action.value;
  cap.last_updated = Date.now() / 1000;
}
async function performAction(kind, id, action, successMessage) {
  const entity = entityByRef(kind, id);
  if (!entity) return;
  const snapshot = structuredClone(state.home);
  setCapabilityState(entity, action);
  if (kind === 'group') {
    for (const deviceId of entity.devices || []) {
      const member = deviceById(deviceId);
      if (member) setCapabilityState(member, action);
    }
  }
  render();
  if (state.detail) renderDetail();
  try {
    let result = { ok: true };
    if (kind === 'group') result = await api.groupAction(id, action);
    else result = await api.deviceAction(id, action);
    if (successMessage) toast(successMessage);
    return result;
  } catch (error) {
    state.home = snapshot;
    render();
    if (state.detail) renderDetail();
    toast(error?.message || 'Устройство не ответило.', 'error');
    if (/Сессия Яндекса|OAuth/.test(error?.message || '')) {
      state.signedIn = false;
      state.home = null;
      closeDetail();
      render();
    }
    throw error;
  }
}

async function runScenario(id) {
  const scenario = scenarios().find((item) => item.id === id);
  if (!scenario || state.runningScenarios.has(id)) return;
  state.runningScenarios.add(id);
  render();
  try {
    await api.runScenario(id);
    toast(`Сценарий «${scenario.name}» запущен`);
    setTimeout(() => loadHome({ quiet: true }), 1600);
  } catch (error) {
    toast(error?.message || 'Не удалось запустить сценарий.', 'error');
  } finally {
    state.runningScenarios.delete(id);
    render();
  }
}

async function loadHome({ quiet = false } = {}) {
  if (!state.signedIn || state.loading) return;
  state.loading = true;
  updateShell();
  if (!state.home && !quiet) render();
  try {
    const raw = await api.loadHome();
    state.home = normalizeHome(raw);
    state.lastUpdated = new Date();
    if (!currentHousehold() || !state.home.households.some((h) => h.id === state.settings.householdId)) {
      state.settings.householdId = state.home.households[0]?.id || '';
    }
    if (state.roomId !== 'all' && state.roomId !== 'none' && !roomById(state.roomId)) state.roomId = 'all';
    render();
    if (state.detail) renderDetail();
  } catch (error) {
    if (!quiet || /Сессия Яндекса|OAuth|доступ к умному дому/.test(error?.message || '')) {
      toast(error?.message || 'Не удалось загрузить умный дом.', 'error');
    }
    if (/Сессия Яндекса|OAuth|доступ к умному дому/.test(error?.message || '')) {
      state.signedIn = false;
      state.home = null;
      closeDetail();
    }
    render();
  } finally {
    state.loading = false;
    updateShell();
  }
}

function checkUpdatesOnStart() {
  api.onUpdateProgress?.((progress) => {
    const el = $('#updateProgress');
    if (el) el.textContent = progress.total ? `Скачано ${progress.percent}%` : 'Скачиваю обновление…';
  });
  setTimeout(async () => {
    try {
      const result = await api.checkUpdate();
      state.update = result.update;
      state.updateChecked = true;
      if (result.update) {
        toast(`Доступна версия ${result.update.version} — обновиться можно в настройках`);
        if (state.view === 'settings') render();
      }
    } catch {}
  }, 2500);
}
async function login() {
  const buttons = $$('#loginButton, [data-action="login"]');
  buttons.forEach((button) => { button.disabled = true; button.innerHTML = `${icon('refresh')}Открываю Яндекс…`; });
  try {
    await api.login();
    state.signedIn = true;
    state.home = null;
    state.view = 'home';
    toast('Вы вошли через Яндекс OAuth');
    render();
    await loadHome();
    startPolling();
    checkUpdatesOnStart();
  } catch (error) {
    toast(error?.message || 'Вход через Яндекс не завершён.', 'error');
    render();
  }
}
async function logout() {
  const ok = await confirmModal({
    title: 'Выйти из аккаунта?',
    text: 'Приложение забудет разрешение Яндекса на этом компьютере. Устройства и сценарии в самом умном доме не изменятся.',
    confirmText: 'Выйти',
  });
  if (!ok) return;
  try { await api.logout(); } catch {}
  state.signedIn = false;
  state.home = null;
  closeDetail();
  render();
  toast('Вы вышли из аккаунта Яндекса');
}

function startPolling() {
  clearInterval(state.pollTimer);
  state.pollTimer = setInterval(() => {
    if (!state.settings.autoRefresh || !state.signedIn || document.hidden || state.loading) return;
    if (state.detail && detailSheet.contains(document.activeElement)) return;
    loadHome({ quiet: true });
  }, 30000);
}

async function refreshEntity(kind, id) {
  try {
    const payload = kind === 'group' ? await api.loadGroup(id) : await api.loadDevice(id);
    const fresh = payload?.device || payload?.group || payload;
    const list = kind === 'group' ? state.home.groups : state.home.devices;
    const index = list.findIndex((item) => item.id === id);
    if (index >= 0 && fresh && typeof fresh === 'object') list[index] = { ...list[index], ...fresh };
    state.lastUpdated = new Date();
    render();
    renderDetail();
    toast('Состояние обновлено');
  } catch (error) {
    toast(error?.message || 'Не удалось обновить устройство.', 'error');
  }
}

function showHouseholds() {
  if (!state.home || state.home.households.length < 2) {
    toast(state.home ? 'У вас один дом в аккаунте Яндекса' : 'Сначала войдите через OAuth');
    return;
  }
  showModal(`<h2 id="modalTitle">Выберите дом</h2><p>Комнаты и устройства переключатся на выбранный дом.</p>
    <div class="household-list">${state.home.households.map((household) => `
      <button class="household-option ${household.id === currentHousehold().id ? 'is-active' : ''}" type="button" data-household="${escapeHtml(household.id)}">
        <strong>${escapeHtml(household.name)}</strong><span>${devices().filter((d) => d.household_id === household.id).length} устройств</span>
      </button>`).join('')}</div>`);
  $$('[data-household]', modalContent).forEach((button) => button.addEventListener('click', async () => {
    await saveSettings({ householdId: button.dataset.household });
    state.roomId = 'all';
    closeModal();
    closeDetail();
    render();
  }));
}
function showAddDevice() {
  showModal(`<h2 id="modalTitle">Добавить устройство</h2>
    <p>Яндекс разрешает подключать новые устройства только в мобильном приложении «Дом с Алисой»: там есть поиск по Bluetooth и Wi‑Fi, QR-коды и инструкции производителя.</p>
    <p>Откройте приложение на телефоне, нажмите <strong>＋</strong>, добавьте устройство в нужную комнату, а затем вернитесь сюда и нажмите обновление. Оно появится автоматически.</p>
    <div class="modal__actions"><button class="button button--glass" type="button" data-modal-close>Понятно</button>
    <button class="button button--primary" type="button" data-modal-refresh>${icon('refresh')}Обновить список</button></div>`);
  $('[data-modal-close]', modalContent).addEventListener('click', closeModal);
  $('[data-modal-refresh]', modalContent).addEventListener('click', () => { closeModal(); loadHome(); });
}

async function handleAction(button, event) {
  const action = button.dataset.action;
  const kind = button.dataset.kind || 'device';
  const id = button.dataset.id;
  if (action === 'open-assistant') {
    await api.openAssistant?.();
  } else if (action === 'save-assistant') {
    const patch = {
      baseUrl: $('#aiBase')?.value || '',
      model: $('#aiModel')?.value || '',
    };
    const key = $('#aiKey')?.value?.trim();
    if (key) patch.key = key;
    state.assistant = await api.saveAssistantSettings(patch);
    toast('Настройки Алисы сохранены');
    render();
  } else if (action === 'check-update') {
    button.disabled = true;
    try {
      const result = await api.checkUpdate();
      state.update = result.update;
      state.updateChecked = true;
      render();
      toast(result.update ? `Доступна версия ${result.update.version}` : 'У вас последняя версия');
    } catch (error) { toast(error?.message || 'Не удалось проверить обновления.', 'error'); button.disabled = false; }
  } else if (action === 'install-update') {
    button.disabled = true;
    button.innerHTML = `${icon('refresh')}Скачиваю обновление…`;
    try { await api.installUpdate(); toast('Обновление устанавливается, приложение перезапустится'); }
    catch (error) { toast(error?.message || 'Не удалось обновиться.', 'error'); render(); }
  } else if (action === 'power-on' || action === 'power-off') {
    event.stopPropagation();
    await performAction(kind, id, { type: 'devices.capabilities.on_off', instance: 'on', value: action === 'power-on' }).catch(() => {});
  } else if (action === 'toggle-power') {
    event.stopPropagation();
    const entity = entityByRef(kind, id);
    const next = !(isOn(entity) === true);
    await performAction(kind, id, { type: 'devices.capabilities.on_off', instance: 'on', value: next }).catch(() => {});
  } else if (action === 'open-detail') {
    openDetail(kind, id);
  } else if (action === 'close-detail') {
    closeDetail();
  } else if (action === 'toggle-favorite') {
    event.stopPropagation();
    const key = favoriteKey(kind, id);
    const favorites = new Set(state.settings.favorites || []);
    if (favorites.has(key)) favorites.delete(key); else favorites.add(key);
    await saveSettings({ favorites: [...favorites] });
    render();
    if (state.detail) renderDetail();
  } else if (action === 'run-scenario') {
    await runScenario(id);
  } else if (action === 'select-room') {
    state.roomId = id;
    saveSettings({ roomId: id });
    render();
  } else if (action === 'open-room') {
    state.roomId = id;
    state.view = 'rooms';
    saveSettings({ roomId: id, view: 'rooms' });
    render();
    content.scrollTo({ top: 520, behavior: 'smooth' });
  } else if (action === 'select-category') {
    state.category = id;
    render();
  } else if (action === 'go-view') {
    state.view = id;
    saveSettings({ view: id });
    render();
    content.scrollTop = 0;
  } else if (action === 'summary') {
    if (button.dataset.viewTarget) state.view = button.dataset.viewTarget;
    else { state.view = 'devices'; state.category = button.dataset.category || 'all'; }
    saveSettings({ view: state.view });
    render();
    content.scrollTop = 0;
  } else if (action === 'clear-filters' || action === 'clear-search') {
    state.roomId = 'all'; state.category = 'all'; state.query = '';
    $('#searchInput').value = '';
    render();
  } else if (action === 'set-color') {
    const entity = entityByRef(kind, id);
    const cap = capability(entity, 'devices.capabilities.color_setting');
    const color = button.dataset.color;
    const actionValue = cap?.parameters?.color_model === 'hsv'
      ? { type: 'devices.capabilities.color_setting', instance: 'hsv', value: hexToHsv(color) }
      : { type: 'devices.capabilities.color_setting', instance: 'rgb', value: hexToRgb(color) };
    await performAction(kind, id, actionValue).catch(() => {});
  } else if (action === 'set-scene') {
    await performAction(kind, id, { type: 'devices.capabilities.color_setting', instance: 'scene', value: button.dataset.scene }).catch(() => {});
  } else if (action === 'set-mode') {
    await performAction(kind, id, { type: 'devices.capabilities.mode', instance: button.dataset.instance, value: button.dataset.value }).catch(() => {});
  } else if (action === 'set-toggle') {
    await performAction(kind, id, { type: 'devices.capabilities.toggle', instance: button.dataset.instance, value: button.dataset.value === 'true' }).catch(() => {});
  } else if (action === 'relative-range') {
    await performAction(kind, id, { type: 'devices.capabilities.range', instance: button.dataset.instance, value: Number(button.dataset.delta), relative: true }).catch(() => {});
  } else if (action === 'refresh-entity') {
    await refreshEntity(kind, id);
  } else if (action === 'open-stream') {
    button.disabled = true;
    try {
      const result = await performAction('device', id, { type: 'devices.capabilities.video_stream', instance: 'get_stream', value: { protocols: ['hls'] } });
      if (result?.streamUrl) {
        showModal(`<h2 id="modalTitle">Видеопоток готов</h2><p>Яндекс выдал временную HLS-ссылку. Её можно открыть в плеере, который поддерживает HLS.</p>
          <div class="modal__actions"><button class="button button--glass" type="button" data-modal-close>Закрыть</button>
          <button class="button button--primary" type="button" data-open-stream>${icon('external')}Открыть поток</button></div>`);
        $('[data-modal-close]', modalContent).addEventListener('click', closeModal);
        $('[data-open-stream]', modalContent).addEventListener('click', () => api.openExternal(result.streamUrl));
      } else toast('Камера не вернула ссылку на поток.', 'error');
    } catch {}
    button.disabled = false;
  } else if (action === 'delete-device') {
    const entity = deviceById(id);
    const ok = await confirmModal({
      title: `Удалить «${entity?.name || 'устройство'}»?`,
      text: 'Устройство будет удалено из умного дома Яндекса. Вернуть его можно будет только повторным подключением в мобильном приложении.',
      confirmText: 'Удалить навсегда',
      danger: true,
    });
    if (!ok) return;
    try {
      await api.deleteDevice(id);
      closeDetail();
      toast('Устройство удалено из умного дома');
      await loadHome({ quiet: true });
    } catch (error) {
      toast(error?.message || 'Не удалось удалить устройство.', 'error');
    }
  } else if (action === 'setting-segment') {
    await saveSettings({ [button.dataset.setting]: button.dataset.value });
    render();
  } else if (action === 'setting-toggle') {
    const setting = button.dataset.setting;
    await saveSettings({ [setting]: !state.settings[setting] });
    if (setting === 'autoRefresh') startPolling();
    render();
  } else if (action === 'login') {
    await login();
  } else if (action === 'logout') {
    await logout();
  }
}

function bindEvents() {
  hydrateIcons();
  $('#aliceCard')?.addEventListener('click', () => api.openAssistant?.());
  $('#updateButton')?.addEventListener('click', async () => {
    const button = $('#updateButton');
    const label = $('#updateButtonLabel');
    if (state.update) { state.view = 'settings'; render(); return; }
    button.disabled = true;
    if (label) label.textContent = 'Проверяю…';
    try {
      const result = await api.checkUpdate();
      state.update = result.update;
      state.updateChecked = true;
      toast(result.update ? `Доступна версия ${result.update.version} — нажмите кнопку ещё раз` : 'Обновлений нет, у вас последняя версия');
    } catch (error) {
      toast(error?.message || 'Не удалось проверить обновления.', 'error');
    } finally {
      button.disabled = false;
      updateShell();
    }
  });
  $$('.side-nav__item[data-view]').forEach((button) => button.addEventListener('click', () => {
    state.view = button.dataset.view;
    saveSettings({ view: state.view });
    render();
    content.scrollTop = 0;
  }));
  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (button) handleAction(button, event);
  });
  document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      $('#searchInput').focus();
      $('#searchInput').select();
    } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'r') {
      event.preventDefault();
      loadHome();
    } else if (event.key === 'Escape') {
      if (!modalBackdrop.hidden) closeModal();
      else if (state.detail) closeDetail();
    } else if ((event.key === 'Enter' || event.key === ' ') && event.target.matches?.('.device-card')) {
      event.preventDefault();
      openDetail(event.target.dataset.kind, event.target.dataset.id);
    }
  });
  $('#searchInput').addEventListener('input', (event) => {
    state.query = event.target.value.trim();
    if (state.view === 'settings' && state.query) state.view = 'home';
    render();
  });
  $('#refreshButton').addEventListener('click', () => loadHome());
  $('#themeButton').addEventListener('click', async () => {
    await saveSettings({ theme: state.settings.theme === 'light' ? 'dark' : 'light' });
    render();
    if (state.detail) renderDetail();
  });
  $('#addButton').addEventListener('click', showAddDevice);
  $('#householdButton').addEventListener('click', showHouseholds);
  $('#minimizeButton').addEventListener('click', () => api.minimize());
  $('#maximizeButton').addEventListener('click', () => api.toggleMaximize());
  $('#closeButton').addEventListener('click', () => api.close());
  sheetBackdrop.addEventListener('click', closeDetail);
  modalBackdrop.addEventListener('click', (event) => { if (event.target === modalBackdrop) closeModal(); });
  $('#modalClose').addEventListener('click', closeModal);
  api.onRefreshRequest?.(() => loadHome());
  api.onWindowState?.(({ maximized }) => {
    $('#maximizeButton').innerHTML = icon(maximized ? 'minus' : 'square');
    $('#maximizeButton').setAttribute('aria-label', maximized ? 'Восстановить' : 'Развернуть');
  });

  document.addEventListener('input', (event) => {
    const input = event.target;
    if (input.matches('[data-range-control], [data-temp-control]')) {
      const min = Number(input.min); const max = Number(input.max); const value = Number(input.value);
      input.style.setProperty('--fill', `${max > min ? ((value - min) / (max - min)) * 100 : 0}%`);
      const output = input.closest('.control-block')?.querySelector('[data-range-output]');
      if (output) output.textContent = input.matches('[data-temp-control]') ? `${formatNumber(value)}K` : `${formatNumber(value)}${input.dataset.unit || ''}`;
    }
  });
  document.addEventListener('change', async (event) => {
    const input = event.target;
    if (input.matches('[data-range-control]')) {
      await performAction(input.dataset.kind, input.dataset.id, {
        type: 'devices.capabilities.range', instance: input.dataset.instance, value: Number(input.value),
      }).catch(() => {});
    } else if (input.matches('[data-temp-control]')) {
      await performAction(input.dataset.kind, input.dataset.id, {
        type: 'devices.capabilities.color_setting', instance: 'temperature_k', value: Math.round(Number(input.value)),
      }).catch(() => {});
    } else if (input.matches('[data-custom-color]')) {
      const entity = entityByRef(input.dataset.kind, input.dataset.id);
      const cap = capability(entity, 'devices.capabilities.color_setting');
      const action = cap?.parameters?.color_model === 'hsv'
        ? { type: 'devices.capabilities.color_setting', instance: 'hsv', value: hexToHsv(input.value) }
        : { type: 'devices.capabilities.color_setting', instance: 'rgb', value: hexToRgb(input.value) };
      await performAction(input.dataset.kind, input.dataset.id, action).catch(() => {});
    }
  });

  let pointerFrame = 0;
  document.addEventListener('pointermove', (event) => {
    if (pointerFrame) return;
    pointerFrame = requestAnimationFrame(() => {
      pointerFrame = 0;
      const target = event.target.closest?.('.glass, .device-card, .scenario-card, .summary-card, .room-card');
      if (!target) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty('--mx', `${clamp(((event.clientX - rect.left) / rect.width) * 100, 0, 100)}%`);
      target.style.setProperty('--my', `${clamp(((event.clientY - rect.top) / rect.height) * 100, 0, 100)}%`);
    });
  }, { passive: true });
}

async function init() {
  bindEvents();
  try {
    state.bootstrap = await api.bootstrap();
    try { state.assistant = await api.assistantSettings(); } catch {}
    state.settings = {
      theme: 'dark', glass: 78, background: 'aurora', compact: false, reduceMotion: false,
      autoRefresh: true, closeToTray: true, autostart: false, favorites: [], householdId: '', roomId: 'all', view: 'home',
      ...(state.bootstrap.settings || {}),
    };
    state.signedIn = Boolean(state.bootstrap.signedIn);
    state.view = state.settings.view || 'home';
    state.roomId = state.settings.roomId || 'all';
    applySettings();
    render();
    if (state.signedIn) await loadHome();
    startPolling();
    checkUpdatesOnStart();
  } catch (error) {
    state.settings = { theme: 'dark', glass: 78, background: 'aurora', favorites: [] };
    applySettings();
    render();
    toast(error?.message || 'Не удалось запустить приложение.', 'error');
  }
}

init();
