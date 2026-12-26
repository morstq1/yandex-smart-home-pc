'use strict';

const API_BASE = 'https://api.iot.yandex.net/v1.0';
// The OAuth application already created for Lagoon (iot:view + iot:control).
// A client id is a public identifier, not a secret. The user only signs in on
// Yandex's own OAuth page and grants access; no code has to be copied by hand.
const DEFAULT_CLIENT_ID = 'd54e2eec2a9e4343b361df2efd0d1a56';

function authorizeUrl(clientId = DEFAULT_CLIENT_ID, state = '') {
  const url = new URL('https://oauth.yandex.ru/authorize');
  url.searchParams.set('response_type', 'token');
  url.searchParams.set('client_id', String(clientId).trim());
  url.searchParams.set('scope', 'iot:view iot:control');
  if (state) url.searchParams.set('state', String(state));
  url.searchParams.set('force_confirm', 'yes');
  return url.toString();
}

function isOAuthHost(value) {
  try {
    const host = new URL(value).hostname.toLowerCase();
    return host === 'oauth.yandex.ru' || host === 'oauth.yandex.com';
  } catch { return false; }
}

function tokenFromRedirect(value) {
  if (!value || typeof value !== 'string' || !isOAuthHost(value)) return null;
  for (const separator of ['#', '?']) {
    const at = value.indexOf(separator);
    if (at < 0) continue;
    const params = new URLSearchParams(value.slice(at + 1).split('#')[0]);
    const token = params.get('access_token');
    if (token && token.length >= 10) return token;
  }
  return null;
}

function isVerificationCodeUrl(value) {
  try {
    const url = new URL(value);
    return ['oauth.yandex.ru', 'oauth.yandex.com'].includes(url.hostname.toLowerCase())
      && url.pathname.replace(/\/$/, '').toLowerCase() === '/verification_code';
  } catch {
    return false;
  }
}

function tokenFromPageText(text) {
  if (!text || typeof text !== 'string') return null;
  const labelled = text.match(/access_token\s*[=:]\s*["']?([A-Za-z0-9_\-.]{10,})/);
  if (labelled) return labelled[1];
  const bare = text.match(/\by\d+__[A-Za-z0-9_\-]{10,}\b/);
  return bare ? bare[0] : null;
}

const ACTION_TYPES = new Set([
  'devices.capabilities.on_off',
  'devices.capabilities.range',
  'devices.capabilities.color_setting',
  'devices.capabilities.mode',
  'devices.capabilities.toggle',
  'devices.capabilities.video_stream',
]);

function validateAction(action) {
  if (!action || typeof action !== 'object') throw new Error('Некорректная команда устройству.');
  const { type, instance, value } = action;
  if (!ACTION_TYPES.has(type)) throw new Error('Это умение устройства пока не поддерживается.');
  if (typeof instance !== 'string' || !/^[a-z0-9_.-]{1,64}$/i.test(instance)) {
    throw new Error('Некорректный параметр устройства.');
  }
  const valueType = typeof value;
  if (!['boolean', 'number', 'string'].includes(valueType) && !(value && typeof value === 'object' && !Array.isArray(value))) {
    throw new Error('Некорректное значение команды.');
  }
  if (valueType === 'number' && !Number.isFinite(value)) throw new Error('Некорректное числовое значение.');
  if (valueType === 'string' && value.length > 128) throw new Error('Слишком длинное значение команды.');
  if (value && typeof value === 'object') {
    const entries = Object.entries(value);
    const invalid = entries.some(([k, v]) => {
      if (!/^[a-z0-9_.-]{1,32}$/i.test(k)) return true;
      if (k === 'protocols') return !Array.isArray(v) || v.length > 4 || v.some((item) => typeof item !== 'string' || item.length > 32);
      return !['number', 'string', 'boolean'].includes(typeof v);
    });
    if (entries.length > 8 || invalid) throw new Error('Некорректное значение команды.');
  }
  return { type, instance, value, ...(action.relative === true ? { relative: true } : {}) };
}

function deviceActionBody(deviceId, action) {
  if (typeof deviceId !== 'string' || !deviceId || deviceId.length > 256) throw new Error('Не выбрано устройство.');
  const checked = validateAction(action);
  return {
    devices: [{
      id: deviceId,
      actions: [{ type: checked.type, state: { instance: checked.instance, value: checked.value, ...(checked.relative ? { relative: true } : {}) } }],
    }],
  };
}

function groupActionBody(action) {
  const checked = validateAction(action);
  return { actions: [{ type: checked.type, state: { instance: checked.instance, value: checked.value, ...(checked.relative ? { relative: true } : {}) } }] };
}

function actionResultError(payload) {
  const collections = [];
  if (Array.isArray(payload?.devices)) collections.push(...payload.devices);
  if (payload?.device) collections.push(payload.device);
  if (payload?.group) collections.push(payload.group);
  if (Array.isArray(payload?.capabilities)) collections.push(payload);
  for (const item of collections) {
    for (const capability of item.capabilities || []) {
      const result = capability?.state?.action_result;
      if (result?.status === 'ERROR') {
        return friendlyDeviceError(result.error_code, result.error_message);
      }
    }
  }
  return null;
}

// Raw vendor errors (Tuya etc.) must never reach the user: no tids, no English.
function friendlyDeviceError(code, message) {
  const text = `${code || ''} ${message || ''}`;
  if (/UNREACHABLE|offline|not online|disconnected/i.test(text)) {
    return 'Устройство не в сети. Проверьте, что оно включено в розетку и есть Wi-Fi, затем попробуйте ещё раз.';
  }
  if (/timeout|timed out/i.test(text)) return 'Устройство не ответило вовремя. Попробуйте ещё раз.';
  if (/not supported|unsupported/i.test(text)) return 'Устройство не поддерживает эту команду.';
  if (/permission|forbidden|unauthorized/i.test(text)) return 'Нет доступа к этому устройству. Войдите в Яндекс ещё раз.';
  return 'Устройство отклонило команду. Попробуйте ещё раз чуть позже.';
}

function streamUrlFromAction(payload) {
  const collections = [];
  if (Array.isArray(payload?.devices)) collections.push(...payload.devices);
  if (payload?.device) collections.push(payload.device);
  for (const item of collections) {
    for (const capability of item.capabilities || []) {
      const value = capability?.state?.value;
      const result = capability?.state?.action_result;
      if (result && typeof result.stream_url === 'string') return result.stream_url;
      if (value && typeof value === 'object' && typeof value.stream_url === 'string') return value.stream_url;
      if (typeof value === 'string' && /^https:\/\//i.test(value)) return value;
    }
  }
  return null;
}

function friendlyApiError(status, payload) {
  if (status === 401) return 'Сессия Яндекса закончилась. Войдите ещё раз через OAuth.';
  if (status === 403) return 'Яндекс не дал доступ к умному дому. Войдите ещё раз и разрешите доступ к устройствам.';
  if (status === 404) return 'Яндекс не нашёл это устройство или сценарий. Обновите список.';
  if (status === 429) return 'Слишком много запросов к Яндексу. Подождите немного и попробуйте снова.';
  if (status >= 500) return 'Сервер умного дома Яндекса временно недоступен. Попробуйте чуть позже.';
  const message = payload?.message || payload?.error_description || payload?.error;
  return message ? `Яндекс вернул ошибку: ${String(message).slice(0, 220)}` : `Яндекс вернул ошибку ${status}.`;
}

module.exports = {
  API_BASE,
  DEFAULT_CLIENT_ID,
  authorizeUrl,
  tokenFromRedirect,
  isVerificationCodeUrl,
  tokenFromPageText,
  validateAction,
  deviceActionBody,
  groupActionBody,
  actionResultError,
  friendlyDeviceError,
  streamUrlFromAction,
  friendlyApiError,
};
