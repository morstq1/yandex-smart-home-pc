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

const APP_NAME = 'Дом с Алисой для ПК';
let mainWindow = null;
let authWindow = null;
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

function registerIpc() {
  ipcMain.handle('app:bootstrap', () => ({
    appName: APP_NAME,
    version: app.getVersion(),
    platform: process.platform,
    signedIn: Boolean(loadToken()),
    settings: loadSettings(),
    demo: process.env.YANDEX_HOME_DEMO === '1' || process.argv.includes('--demo'),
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
}

app.on('second-instance', showMainWindow);
app.whenReady().then(() => {
  registerIpc();
  createWindow();
  createTray();
  applyAutostart(Boolean(loadSettings().autostart));
  try {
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
  if (process.platform !== 'darwin') app.quit();
});
