'use strict';

const { app, BrowserWindow, ipcMain, safeStorage, shell, Tray, Menu, nativeImage, globalShortcut, session } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const {
  API_BASE,
  authorizeUrl,
  tokenFromRedirect,
  isVerificationCodeUrl,
  tokenFromPageText,
  deviceActionBody,
  groupActionBody,
  actionResultError,
  streamUrlFromAction,
  friendlyApiError,
} = require('./lib/yandex');
const { UPDATE_REPO, updateFromRelease } = require('./lib/updater');
const { parseCommand, hasCapability, isOn, plural } = require('./lib/assistant');

const APP_NAME = 'Дом с Алисой для ПК';
let mainWindow = null;
let authWindow = null;
let assistantWindow = null;
let aliceCallWindow = null;
let tray = null;
let isQuitting = false;
let oauthToken = '';

app.setName(APP_NAME);
if (process.platform === 'win32') app.setAppUserModelId('ru.morstq.yandex-home-pc');

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) app.quit();

function userFile(name) {
  return path.join(app.getPath('userData'), name);
}

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
}

function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, file);
}

const DEFAULT_SETTINGS = {
  theme: 'dark',
  glass: 78,
  background: 'aurora',
  compact: false,
  reduceMotion: false,
  autoRefresh: true,
  closeToTray: true,
  autostart: false,
  assistantAlways: false,
  favorites: [],
  householdId: '',
  roomId: 'all',
  view: 'home',
};

function loadSettings() {
  const saved = readJson(userFile('settings.json'), {});
  return { ...DEFAULT_SETTINGS, ...(saved && typeof saved === 'object' ? saved : {}) };
}

function saveSettings(patch) {
  const current = loadSettings();
  const next = { ...current };
  const allowed = Object.keys(DEFAULT_SETTINGS);
  for (const key of allowed) {
    if (Object.prototype.hasOwnProperty.call(patch || {}, key)) next[key] = patch[key];
  }
  next.glass = Math.max(35, Math.min(100, Number(next.glass) || DEFAULT_SETTINGS.glass));
  next.favorites = Array.isArray(next.favorites) ? [...new Set(next.favorites.filter((x) => typeof x === 'string'))].slice(0, 500) : [];
  if (next.assistantAlways) { next.autostart = true; next.closeToTray = true; }
  writeJson(userFile('settings.json'), next);
  applyAutostart(Boolean(next.autostart));
  return next;
}

function applyAutostart(enabled) {
  if (process.platform !== 'win32' && process.platform !== 'darwin') return;
  try {
    app.setLoginItemSettings({ openAtLogin: enabled, openAsHidden: true, args: ['--hidden'] });
  } catch {
    // Autostart is a convenience; the app itself must still open normally.
  }
}

function loadToken() {
  if (oauthToken) return oauthToken;
  const saved = readJson(userFile('session.json'), null);
  if (!saved?.token) return '';
  try {
    if (saved.encrypted && safeStorage.isEncryptionAvailable()) {
      oauthToken = safeStorage.decryptString(Buffer.from(saved.token, 'base64'));
    }
  } catch {
    oauthToken = '';
  }
  return oauthToken;
}

function saveToken(token) {
  oauthToken = token || '';
  if (!oauthToken) {
    try { fs.unlinkSync(userFile('session.json')); } catch {}
    return { stored: false };
  }
  if (safeStorage.isEncryptionAvailable()) {
    const encrypted = safeStorage.encryptString(oauthToken).toString('base64');
    writeJson(userFile('session.json'), { encrypted: true, token: encrypted, savedAt: new Date().toISOString() });
    return { stored: true, encrypted: true };
  }
  // Never write an OAuth token as plain text. It stays in memory for this run.
  try { fs.unlinkSync(userFile('session.json')); } catch {}
  return { stored: false, encrypted: false };
}

async function yandexRequest(pathname, options = {}) {
  const token = loadToken();
  if (!token) {
    const error = new Error('Сначала войдите в аккаунт Яндекса через OAuth.');
    error.code = 'AUTH_REQUIRED';
    throw error;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeout || 20000);
  let response;
  try {
    response = await fetch(`${API_BASE}${pathname}`, {
      method: options.method || 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });
  } catch (error) {
    clearTimeout(timer);
    if (error?.name === 'AbortError') throw new Error('Яндекс долго не отвечает. Проверьте интернет и попробуйте ещё раз.');
    throw new Error('Не удалось связаться с умным домом Яндекса. Проверьте интернет.');
  }

  let text;
  try {
    text = await response.text();
  } catch (error) {
    if (error?.name === 'AbortError') throw new Error('Яндекс долго не отвечает. Проверьте интернет и попробуйте ещё раз.');
    throw new Error('Не удалось прочитать ответ умного дома Яндекса.');
  } finally {
    clearTimeout(timer);
  }
  let payload = {};
  if (text) {
    try { payload = JSON.parse(text); } catch { payload = { message: text.slice(0, 300) }; }
  }
  if (!response.ok) {
    const error = new Error(friendlyApiError(response.status, payload));
    error.status = response.status;
    if (response.status === 401) saveToken('');
    throw error;
  }
  const actionError = actionResultError(payload);
  if (actionError) throw new Error(actionError);
  return payload;
}

function iconPath() {
  return path.join(__dirname, 'assets', 'icon.png');
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1380,
    height: 900,
    minWidth: 980,
    minHeight: 680,
    show: false,
    frame: false,
    backgroundColor: '#111116',
    icon: iconPath(),
    title: APP_NAME,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  mainWindow.once('ready-to-show', () => {
    if (!process.argv.includes('--hidden')) mainWindow.show();
  });
  mainWindow.on('close', (event) => {
    const settings = loadSettings();
    if (!isQuitting && settings.closeToTray && tray) {
      event.preventDefault();
      mainWindow.hide();
    }
  });
  mainWindow.on('closed', () => { mainWindow = null; });
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith('file://')) event.preventDefault();
  });
  const sendWindowState = () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('window:state', { maximized: mainWindow.isMaximized() });
    }
  };
  mainWindow.on('maximize', sendWindowState);
  mainWindow.on('unmaximize', sendWindowState);
}

function showMainWindow() {
  if (!mainWindow) createWindow();
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  mainWindow.focus();
}

function createTray() {
  try {
    const image = nativeImage.createFromPath(iconPath()).resize({ width: 20, height: 20 });
    tray = new Tray(image);
    tray.setToolTip(APP_NAME);
    tray.setContextMenu(Menu.buildFromTemplate([
      { label: 'Алиса (Ctrl+Alt+A)', click: toggleAssistant },
      { label: 'Позвонить Алисе', click: openAliceCall },
      { label: 'Открыть умный дом', click: showMainWindow },
      { label: 'Обновить устройства', click: () => { showMainWindow(); mainWindow?.webContents.send('home:refresh-request'); } },
      { type: 'separator' },
      { label: 'Выйти', click: () => { isQuitting = true; app.quit(); } },
    ]));
    tray.on('click', showMainWindow);
    tray.on('double-click', showMainWindow);
  } catch {
    tray = null;
  }
}

function isAllowedAuthUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:') return false;
    const host = url.hostname.toLowerCase();
    return host === 'yandex.ru'
      || host.endsWith('.yandex.ru')
      || host === 'yandex.com'
      || host.endsWith('.yandex.com')
      || host === 'ya.ru'
      || host.endsWith('.ya.ru')
      || host === 'yastatic.net'
      || host.endsWith('.yastatic.net')
      || host === 'yandex.net'
      || host.endsWith('.yandex.net')
      || host === 'smartcaptcha.yandexcloud.net';
  } catch {
    return false;
  }
}

async function probeVerificationPage(win) {
  for (let attempt = 0; attempt < 12; attempt += 1) {
    if (!win || win.isDestroyed()) return null;
    const current = win.webContents.getURL();
    const fromUrl = tokenFromRedirect(current);
    if (fromUrl) return fromUrl;
    if (!isVerificationCodeUrl(current)) return null;
    try {
      const text = await win.webContents.executeJavaScript(
        `(() => {
          const fields = [...document.querySelectorAll('input, textarea')].map((el) => el.value || '').join(' ');
          return location.href + '\\n' + (document.body ? document.body.innerText : '') + '\\n' + fields;
        })()`,
        true,
      );
      const token = tokenFromRedirect(text) || tokenFromPageText(text);
      if (token) return token;
    } catch {
      // The Yandex page may still be replacing its document; retry briefly.
    }
    await new Promise((resolve) => setTimeout(resolve, 350));
  }
  return null;
}

function loginWithYandexOAuth() {
  if (authWindow && !authWindow.isDestroyed()) {
    authWindow.show();
    authWindow.focus();
    return Promise.reject(new Error('Окно входа Яндекса уже открыто.'));
  }

  const oauthState = require('node:crypto').randomBytes(16).toString('hex');
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (error, value) => {
      if (settled) return;
      settled = true;
      if (authWindow && !authWindow.isDestroyed()) authWindow.close();
      authWindow = null;
      if (error) reject(error);
      else resolve(value);
    };

    authWindow = new BrowserWindow({
      width: 560,
      height: 780,
      minWidth: 460,
      minHeight: 620,
      parent: mainWindow || undefined,
      modal: Boolean(mainWindow),
      show: false,
      frame: true,
      backgroundColor: '#ffffff',
      title: 'Вход в Яндекс',
      autoHideMenuBar: true,
      webPreferences: {
        partition: 'persist:yandex-oauth',
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
        spellcheck: false,
      },
    });

    const authSession = session.fromPartition('persist:yandex-oauth');
    authSession.setPermissionRequestHandler((_contents, _permission, callback) => callback(false));
    authSession.setPermissionCheckHandler(() => false);

    const capture = async (url) => {
      if (url && /[#?&]error=/.test(url) && isAllowedAuthUrl(url)) {
        finish(new Error('Яндекс не дал доступ к умному дому. Проверьте аккаунт и разрешите доступ при входе.'));
        return true;
      }
      const stateMatch = String(url || '').match(/[#?&]state=([^&#]+)/);
      if (stateMatch && decodeURIComponent(stateMatch[1]) !== oauthState) {
        finish(new Error('Ответ входа Яндекса не совпал с запросом. Попробуйте войти ещё раз.'));
        return true;
      }
      const direct = tokenFromRedirect(url || '');
      if (direct) {
        const stored = saveToken(direct);
        finish(null, { ok: true, stored: stored.stored, encrypted: stored.encrypted });
        return true;
      }
      if (isVerificationCodeUrl(url || '')) {
        const token = await probeVerificationPage(authWindow);
        if (token) {
          const stored = saveToken(token);
          finish(null, { ok: true, stored: stored.stored, encrypted: stored.encrypted });
          return true;
        }
        finish(new Error('Яндекс завершил вход, но приложение не смогло автоматически получить разрешение. Нажмите «Войти через Яндекс» ещё раз — копировать код не нужно.'));
        return true;
      }
      return false;
    };

    authWindow.webContents.on('will-navigate', (event, url) => {
      if (tokenFromRedirect(url) || isVerificationCodeUrl(url)) {
        event.preventDefault();
        void capture(url);
      } else if (!isAllowedAuthUrl(url)) {
        event.preventDefault();
      }
    });
    authWindow.webContents.on('will-redirect', (event, url) => {
      if (tokenFromRedirect(url) || isVerificationCodeUrl(url)) {
        event.preventDefault();
        void capture(url);
      } else if (!isAllowedAuthUrl(url)) {
        event.preventDefault();
      }
    });
    authWindow.webContents.on('did-navigate', (_event, url) => { void capture(url); });
    authWindow.webContents.on('did-navigate-in-page', (_event, url) => { void capture(url); });
    authWindow.webContents.on('did-finish-load', () => { void capture(authWindow?.webContents.getURL()); });
    authWindow.webContents.setWindowOpenHandler(({ url }) => {
      if (isAllowedAuthUrl(url)) authWindow?.loadURL(url);
      return { action: 'deny' };
    });
    authWindow.once('ready-to-show', () => authWindow?.show());
    authWindow.on('closed', () => {
      authWindow = null;
      if (!settled) {
        settled = true;
        reject(new Error('Вход через Яндекс отменён.'));
      }
    });

    authWindow.loadURL(authorizeUrl(undefined, oauthState)).catch((error) => {
      finish(new Error(`Не удалось открыть страницу входа Яндекса: ${error.message}`));
    });
  });
}

let pendingUpdate = null;

async function checkForUpdate() {
  const response = await fetch(`https://api.github.com/repos/${UPDATE_REPO}/releases/latest`, {
    headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'YandexHomePC' },
  });
  if (!response.ok) throw new Error('Не удалось проверить обновления на GitHub.');
  const release = await response.json();
  pendingUpdate = updateFromRelease(release, app.getVersion());
  return { current: app.getVersion(), update: pendingUpdate };
}

async function downloadAndInstallUpdate() {
  if (!pendingUpdate) await checkForUpdate();
  if (!pendingUpdate) throw new Error('Новой версии нет.');
  if (process.platform !== 'win32') throw new Error('Автообновление работает в Windows-версии.');
  const response = await fetch(pendingUpdate.url, { headers: { 'User-Agent': 'YandexHomePC' } });
  if (!response.ok || !response.body) throw new Error('Не удалось скачать обновление.');
  const target = path.join(app.getPath('temp'), `Yandex-Smart-Home-PC-Setup-${pendingUpdate.version}.exe`);
  const total = pendingUpdate.size || Number(response.headers.get('content-length')) || 0;
  let received = 0;
  const chunks = [];
  for await (const chunk of response.body) {
    chunks.push(chunk);
    received += chunk.length;
    mainWindow?.webContents.send('update:progress', { received, total, percent: total ? Math.round((received / total) * 100) : 0 });
  }
  const data = Buffer.concat(chunks);
  if (total && data.length !== total) throw new Error('Обновление скачалось не полностью. Попробуйте ещё раз.');
  fs.writeFileSync(target, data);
  const { spawn } = require('node:child_process');
  const child = spawn(target, ['/S', '/RELAUNCH=1'], { detached: true, stdio: 'ignore' });
  child.unref();
  isQuitting = true;
  setTimeout(() => app.quit(), 400);
  return { ok: true, version: pendingUpdate.version };
}

function requireString(value, label) {
  if (typeof value !== 'string' || !value || value.length > 512) throw new Error(`${label} не выбран.`);
  return value;
}


// ---- Built-in assistant ("своя Алиса") ----
function assistantMemoryFile() { return userFile('assistant-memory.json'); }
function loadMemory() {
  const saved = readJson(assistantMemoryFile(), []);
  return Array.isArray(saved) ? saved.filter((x) => typeof x === 'string').slice(0, 200) : [];
}
function saveMemory(facts) { writeJson(assistantMemoryFile(), facts.slice(0, 200)); }

function loadAssistantSettings() {
  const saved = readJson(userFile('assistant.json'), {});
  let key = '';
  try {
    if (saved?.key && saved.encrypted && safeStorage.isEncryptionAvailable()) {
      key = safeStorage.decryptString(Buffer.from(saved.key, 'base64'));
    }
  } catch {}
  return {
    baseUrl: typeof saved?.baseUrl === 'string' && saved.baseUrl ? saved.baseUrl : 'https://api.groq.com/openai/v1',
    model: typeof saved?.model === 'string' && saved.model ? saved.model : 'llama-3.3-70b-versatile',
    sttModel: typeof saved?.sttModel === 'string' && saved.sttModel ? saved.sttModel : 'whisper-large-v3-turbo',
    key,
  };
}
function saveAssistantSettings(patch) {
  const current = loadAssistantSettings();
  const next = { ...current };
  if (typeof patch?.baseUrl === 'string') next.baseUrl = patch.baseUrl.trim().replace(/\/$/, '');
  if (typeof patch?.model === 'string') next.model = patch.model.trim();
  if (typeof patch?.sttModel === 'string') next.sttModel = patch.sttModel.trim();
  if (typeof patch?.key === 'string') next.key = patch.key.trim();
  const stored = { baseUrl: next.baseUrl, model: next.model, sttModel: next.sttModel, encrypted: false, key: '' };
  if (next.key && safeStorage.isEncryptionAvailable()) {
    stored.key = safeStorage.encryptString(next.key).toString('base64');
    stored.encrypted = true;
  }
  writeJson(userFile('assistant.json'), stored);
  return { baseUrl: next.baseUrl, model: next.model, sttModel: next.sttModel, hasKey: Boolean(next.key) };
}

function toggleAssistant() {
  if (assistantWindow && !assistantWindow.isDestroyed()) {
    if (assistantWindow.isVisible()) assistantWindow.hide();
    else { assistantWindow.show(); assistantWindow.focus(); }
    return;
  }
  const { screen } = require('electron');
  const area = screen.getPrimaryDisplay().workArea;
  assistantWindow = new BrowserWindow({
    width: 430, height: 660,
    x: area.x + area.width - 454, y: area.y + area.height - 684,
    show: false, frame: false, transparent: false, backgroundColor: '#14141c',
    alwaysOnTop: true, skipTaskbar: true, resizable: false,
    icon: iconPath(), title: 'Алиса', autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false,
    },
  });
  assistantWindow.loadFile(path.join(__dirname, 'renderer', 'assistant.html'));
  assistantWindow.once('ready-to-show', () => { assistantWindow?.show(); assistantWindow?.focus(); });
  assistantWindow.on('closed', () => { assistantWindow = null; });
  assistantWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  assistantWindow.webContents.session.setPermissionRequestHandler((_c, permission, callback) => callback(permission === 'media'));
}


function openAliceCall() {
  if (aliceCallWindow && !aliceCallWindow.isDestroyed()) {
    aliceCallWindow.show(); aliceCallWindow.focus(); return;
  }
  aliceCallWindow = new BrowserWindow({
    width: 520, height: 820, minWidth: 420, minHeight: 620,
    show: false, frame: true, backgroundColor: '#101014',
    icon: iconPath(), title: 'Алиса — звонок', autoHideMenuBar: true,
    webPreferences: {
      partition: 'persist:yandex-oauth',
      contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false,
    },
  });
  const callSession = session.fromPartition('persist:yandex-oauth');
  callSession.setPermissionRequestHandler((_c, permission, callback) => callback(permission === 'media'));
  callSession.setPermissionCheckHandler((_c, permission) => permission === 'media');
  aliceCallWindow.loadURL('https://alice.yandex.ru/');
  aliceCallWindow.once('ready-to-show', () => { aliceCallWindow?.show(); aliceCallWindow?.focus(); });
  aliceCallWindow.on('closed', () => { aliceCallWindow = null; });
  aliceCallWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
}

async function assistantHome() {
  const raw = await yandexRequest('/user/info');
  return {
    devices: raw.devices || [],
    rooms: raw.rooms || [],
    scenarios: raw.scenarios || [],
    households: raw.households || [],
  };
}

async function llmChat(text, home) {
  const cfg = loadAssistantSettings();
  if (!cfg.key) return null;
  const memory = loadMemory();
  const deviceList = home.devices.map((d) => d.name).slice(0, 60).join(', ');
  const response = await fetch(`${cfg.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${cfg.key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: cfg.model,
      messages: [
        { role: 'system', content: `Ты Алиса — домашний помощник в приложении умного дома пользователя. Отвечай по-русски, коротко и тепло. Память о пользователе: ${memory.join('; ') || 'пока пусто'}. Устройства дома: ${deviceList || 'нет'}. Управлением устройствами занимается приложение по командам вида «включи свет в кухне» — если просят такое, подскажи формулировку.` },
        { role: 'user', content: text },
      ],
      max_tokens: 400,
    }),
  });
  if (!response.ok) throw new Error('Нейросеть не ответила. Проверьте ключ и модель в настройках Алисы.');
  const payload = await response.json();
  return payload.choices?.[0]?.message?.content?.trim() || null;
}

async function assistantAsk(rawText) {
  const text = String(rawText || '').slice(0, 500);
  let home = { devices: [], rooms: [], scenarios: [] };
  try { home = await assistantHome(); } catch { /* memory/chat still work signed out */ }
  const cmd = parseCommand(text, home);
  const names = (list) => list.map((d) => `«${d.name}»`).join(', ');
  switch (cmd.kind) {
    case 'empty': return { reply: 'Я слушаю. Скажите команду или вопрос.' };
    case 'greeting': return { reply: 'Привет! Чем помочь дому?' };
    case 'time': return { reply: `Сейчас ${new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}.` };
    case 'date': return { reply: `Сегодня ${new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })}.` };
    case 'help': return { reply: 'Могу: включать и выключать устройства и свет по комнатам («включи свет в кухне», «выключи всё»), менять яркость и температуру, запускать сценарии по имени, говорить, что включено и какая температура дома. Память: «запомни, что…», «что ты помнишь?», «забудь…». С ключом нейросети в настройках отвечаю и на обычные вопросы. Вызываюсь по Ctrl+Alt+A, даже когда приложение свёрнуто в трей.' };
    case 'remember': {
      const facts = loadMemory();
      if (!facts.includes(cmd.fact)) { facts.push(cmd.fact); saveMemory(facts); }
      return { reply: `Запомнила: ${cmd.fact}.` };
    }
    case 'memory': {
      const facts = loadMemory();
      return { reply: facts.length ? `Я помню:\n• ${facts.join('\n• ')}` : 'Пока ничего не запомнила. Скажите «запомни, что…».' };
    }
    case 'forget': {
      if (/^(все|всё|всю память)/.test(cmd.query)) { saveMemory([]); return { reply: 'Хорошо, я всё забыла.' }; }
      const facts = loadMemory();
      const kept = facts.filter((f) => !f.toLowerCase().includes(cmd.query));
      saveMemory(kept);
      return { reply: kept.length === facts.length ? 'Такого в памяти не нашла.' : 'Забыла.' };
    }
    case 'temperature': {
      const sensors = home.devices.filter((d) => /sensor/.test(d.type || ''));
      const read = (instance) => {
        for (const d of sensors) {
          const prop = (d.properties || []).find((p) => (p.state?.instance || p.parameters?.instance) === instance);
          if (prop && typeof prop.state?.value === 'number') return prop.state.value;
        }
        return null;
      };
      const temp = read('temperature');
      const humidity = read('humidity');
      if (temp === null) return { reply: 'Датчиков температуры в доме не вижу.' };
      return { reply: `Дома ${temp}°C${humidity !== null ? `, влажность ${humidity}%` : ''}.` };
    }
    case 'what-on': {
      const on = home.devices.filter((d) => isOn(d));
      return { reply: on.length ? `Сейчас работает ${on.length} ${plural(on.length, ['устройство', 'устройства', 'устройств'])}: ${names(on)}.` : 'Сейчас всё выключено.' };
    }
    case 'scenario': {
      await yandexRequest(`/scenarios/${encodeURIComponent(cmd.scenario.id)}/actions`, { method: 'POST', body: {} });
      return { reply: `Запустила сценарий «${cmd.scenario.name}».` };
    }
    case 'scenario-not-found':
      return { reply: home.scenarios.length ? `Такого сценария не нашла. Есть: ${home.scenarios.map((s) => `«${s.name}»`).join(', ')}.` : 'Сценариев в доме пока нет.' };
    case 'device-not-found':
      return { reply: 'Не поняла, какое устройство. Назовите его как в приложении или скажите комнату, например «включи свет в кухне».' };
    case 'power': {
      for (const device of cmd.devices) {
        await yandexRequest('/devices/actions', {
          method: 'POST',
          body: deviceActionBody(device.id, { type: 'devices.capabilities.on_off', instance: 'on', value: cmd.on }),
        });
      }
      mainWindow?.webContents.send('home:refresh-request');
      return { reply: cmd.all
        ? `${cmd.on ? 'Включила' : 'Выключила'} всё: ${cmd.devices.length} ${plural(cmd.devices.length, ['устройство', 'устройства', 'устройств'])}.`
        : `${cmd.on ? 'Включила' : 'Выключила'} ${names(cmd.devices)}.` };
    }
    case 'range': {
      const replies = [];
      for (const device of cmd.devices) {
        const cap = (device.capabilities || []).find((c) => String(c.type).includes('range')
          && (c.state?.instance === cmd.instance || c.parameters?.instance === cmd.instance));
        const current = typeof cap?.state?.value === 'number' ? cap.state.value : (cmd.instance === 'brightness' ? 50 : 22);
        const min = cap?.parameters?.range?.min ?? (cmd.instance === 'brightness' ? 0 : 16);
        const max = cap?.parameters?.range?.max ?? (cmd.instance === 'brightness' ? 100 : 30);
        const value = Math.max(min, Math.min(max, cmd.value !== null ? cmd.value : current + cmd.delta));
        await yandexRequest('/devices/actions', {
          method: 'POST',
          body: deviceActionBody(device.id, { type: 'devices.capabilities.range', instance: cmd.instance, value }),
        });
        replies.push(`«${device.name}» — ${value}${cmd.instance === 'brightness' ? '%' : '°C'}`);
      }
      mainWindow?.webContents.send('home:refresh-request');
      return { reply: `Готово: ${replies.join(', ')}.` };
    }
    default: {
      const reply = await llmChat(text, home).catch((error) => { throw error; });
      if (reply) return { reply };
      return { reply: 'Команды дому я понимаю сразу, а для обычных вопросов нужен ключ нейросети — он вводится в настройках, в карточке «Алиса». Спросите «что ты умеешь?» — расскажу команды.' };
    }
  }
}

async function assistantTranscribe(base64, mime) {
  const cfg = loadAssistantSettings();
  if (!cfg.key) throw new Error('Для голоса нужен ключ нейросети в настройках, в карточке «Алиса» — распознавание идёт через него. Текстом команды работают без ключа.');
  const data = Buffer.from(String(base64 || ''), 'base64');
  if (!data.length || data.length > 12 * 1024 * 1024) throw new Error('Запись слишком длинная.');
  const form = new FormData();
  form.append('file', new Blob([data], { type: mime || 'audio/webm' }), 'voice.webm');
  form.append('model', cfg.sttModel);
  form.append('language', 'ru');
  const response = await fetch(`${cfg.baseUrl}/audio/transcriptions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${cfg.key}` },
    body: form,
  });
  if (!response.ok) throw new Error('Голос не распознался. Проверьте ключ и модель распознавания в настройках Алисы.');
  const payload = await response.json();
  return String(payload.text || '').trim();
}

function registerIpc() {
  ipcMain.handle('app:bootstrap', () => ({
    appName: APP_NAME,
    version: app.getVersion(),
    platform: process.platform,
    signedIn: Boolean(loadToken()),
    settings: loadSettings(),
  }));
  ipcMain.handle('settings:save', (_event, patch) => saveSettings(patch));
  ipcMain.handle('update:check', () => checkForUpdate());
  ipcMain.handle('update:install', () => downloadAndInstallUpdate());
  ipcMain.handle('auth:login', () => loginWithYandexOAuth());
  ipcMain.handle('auth:logout', async () => {
    saveToken('');
    try {
      const authSession = session.fromPartition('persist:yandex-oauth');
      await authSession.clearStorageData({ storages: ['cookies', 'localstorage', 'indexdb'] });
      await authSession.clearCache();
    } catch {}
    return { ok: true };
  });
  ipcMain.handle('home:load', () => yandexRequest('/user/info'));
  ipcMain.handle('home:device', (_event, deviceId) => yandexRequest(`/devices/${encodeURIComponent(requireString(deviceId, 'Устройство'))}`));
  ipcMain.handle('home:group', (_event, groupId) => yandexRequest(`/groups/${encodeURIComponent(requireString(groupId, 'Группа'))}`));
  ipcMain.handle('home:device-action', async (_event, deviceId, action) => {
    const payload = await yandexRequest('/devices/actions', {
      method: 'POST',
      body: deviceActionBody(requireString(deviceId, 'Устройство'), action),
    });
    return { ok: true, streamUrl: streamUrlFromAction(payload) };
  });
  ipcMain.handle('home:group-action', async (_event, groupId, action) => {
    await yandexRequest(`/groups/${encodeURIComponent(requireString(groupId, 'Группа'))}/actions`, {
      method: 'POST',
      body: groupActionBody(action),
    });
    return { ok: true };
  });
  ipcMain.handle('home:scenario', async (_event, scenarioId) => {
    await yandexRequest(`/scenarios/${encodeURIComponent(requireString(scenarioId, 'Сценарий'))}/actions`, {
      method: 'POST',
      body: {},
    });
    return { ok: true };
  });
  ipcMain.handle('home:delete-device', async (_event, deviceId) => {
    await yandexRequest(`/devices/${encodeURIComponent(requireString(deviceId, 'Устройство'))}`, { method: 'DELETE' });
    return { ok: true };
  });
  ipcMain.handle('shell:open', async (_event, url) => {
    if (typeof url !== 'string' || !/^https:\/\//i.test(url)) throw new Error('Можно открывать только безопасные ссылки.');
    await shell.openExternal(url);
    return { ok: true };
  });
  ipcMain.handle('window:minimize', () => mainWindow?.minimize());
  ipcMain.handle('window:maximize', () => {
    if (!mainWindow) return false;
    if (mainWindow.isMaximized()) mainWindow.unmaximize();
    else mainWindow.maximize();
    return mainWindow.isMaximized();
  });
  ipcMain.handle('window:close', () => mainWindow?.close());
  ipcMain.handle('window:quit', () => { isQuitting = true; app.quit(); });
  ipcMain.handle('assistant:open', () => { toggleAssistant(); return { ok: true }; });
  ipcMain.handle('assistant:call', () => { openAliceCall(); return { ok: true }; });
  ipcMain.handle('assistant:hide', () => { assistantWindow?.hide(); return { ok: true }; });
  ipcMain.handle('assistant:ask', (_event, text) => assistantAsk(text));
  ipcMain.handle('assistant:transcribe', (_event, base64, mime) => assistantTranscribe(base64, mime));
  ipcMain.handle('assistant:memory', () => loadMemory());
  ipcMain.handle('assistant:forget-all', () => { saveMemory([]); return { ok: true }; });
  ipcMain.handle('assistant:settings', () => {
    const cfg = loadAssistantSettings();
    return { baseUrl: cfg.baseUrl, model: cfg.model, sttModel: cfg.sttModel, hasKey: Boolean(cfg.key) };
  });
  ipcMain.handle('assistant:settings-save', (_event, patch) => saveAssistantSettings(patch || {}));
}

app.on('second-instance', showMainWindow);
app.whenReady().then(() => {
  registerIpc();
  createWindow();
  createTray();
  applyAutostart(Boolean(loadSettings().autostart));
  try {
    globalShortcut.register('Control+Alt+A', toggleAssistant);
    globalShortcut.register('Control+Alt+H', () => {
      if (mainWindow?.isVisible()) mainWindow.hide();
      else showMainWindow();
    });
  } catch {}
  app.on('activate', showMainWindow);
});

app.on('before-quit', () => {
  isQuitting = true;
  globalShortcut.unregisterAll();
});

app.on('window-all-closed', () => {
  // Stay resident in the tray so the assistant answers on Ctrl+Alt+A
  // even with the main window closed. Quit lives in the tray menu.
  if (!tray && process.platform !== 'darwin') app.quit();
});
