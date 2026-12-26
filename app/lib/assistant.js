'use strict';

// Local command parser for the built-in assistant. Pure functions, no Electron,
// so they are unit-tested. Device control is deterministic here; free-form chat
// is delegated to the user's own LLM key in main.js when one is configured.

function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[«»"']/g, ' ')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const STOP = new Set(['в', 'на', 'и', 'пожалуйста', 'алиса', 'мне', 'мой', 'моя', 'мои', 'это', 'там', 'тут', 'сейчас', 'быстро', 'давай', 'ну', 'же', 'для', 'у', 'к', 'от', 'до', 'по', 'за', 'из', 'что', 'как']);

function tokens(text) {
  return normalize(text).split(' ').filter((t) => t && !STOP.has(t));
}

function stem(word) {
  return word.length > 4 ? word.slice(0, Math.max(4, word.length - 2)) : word;
}

function matchScore(queryTokens, name) {
  const nameTokens = tokens(name);
  if (!nameTokens.length) return 0;
  let score = 0;
  for (const nt of nameTokens) {
    if (queryTokens.includes(nt)) score += 3;
    else if (queryTokens.some((q) => stem(q) === stem(nt) || q.startsWith(stem(nt)) || nt.startsWith(stem(q)))) score += 2;
  }
  return score;
}

const TYPE_WORDS = [
  [/свет|ламп|люстр|бра|подсвет/, 'light'],
  [/розет/, 'socket'],
  [/штор|карниз|жалюз/, 'curtain'],
  [/кондиционер|климат|обогревател|батаре/, 'climate'],
  [/увлажнител/, 'humidifier'],
  [/чайник/, 'kettle'],
  [/телевизор|тв\b/, 'media'],
  [/пылесос/, 'vacuum'],
  [/колонк|станци/, 'speaker'],
];

function deviceKind(device) {
  const type = String(device?.type || '');
  if (type.includes('light')) return 'light';
  if (type.includes('socket')) return 'socket';
  if (type.includes('curtain')) return 'curtain';
  if (type.includes('climate') || type.includes('thermostat')) return 'climate';
  if (type.includes('humidifier')) return 'humidifier';
  if (type.includes('kettle')) return 'kettle';
  if (type.includes('media') || type.includes('tv')) return 'media';
  if (type.includes('vacuum')) return 'vacuum';
  if (type.includes('smart_speaker')) return 'speaker';
  return 'other';
}

function hasCapability(device, typePart, instance) {
  return (device?.capabilities || []).some((cap) => String(cap.type || '').includes(typePart)
    && (!instance || cap.state?.instance === instance || cap.parameters?.instance === instance));
}

function isOnlineDevice(device) {
  if (typeof device?.online === 'boolean') return device.online;
  const status = device?.state?.status || device?.status || device?.state_info?.status;
  if (typeof status === 'string') return status.toLowerCase() !== 'offline';
  if (typeof device?.state === 'string') return device.state.toLowerCase() !== 'offline';
  return true;
}

function isOn(device) {
  const cap = (device?.capabilities || []).find((c) => String(c.type || '').includes('on_off'));
  return cap?.state?.value === true;
}

// home: { devices, rooms, scenarios } in raw /user/info shape.
function parseCommand(rawText, home) {
  const text = normalize(rawText);
  const devices = home?.devices || [];
  const rooms = home?.rooms || [];
  const scenarios = home?.scenarios || [];
  if (!text) return { kind: 'empty' };

  let m = text.match(/^запомни(?:\s+что)?\s+(.+)$/);
  if (m) return { kind: 'remember', fact: m[1].trim() };
  if (/^(что ты помнишь|твоя память|покажи память|что в памяти)/.test(text)) return { kind: 'memory' };
  m = text.match(/^забудь\s+(.+)$/);
  if (m) return { kind: 'forget', query: m[1].trim() };
  if (/^(привет|здравствуй|добрый день|добрый вечер|доброе утро)\b/.test(text)) return { kind: 'greeting' };
  if (/(который час|сколько времени|какое время)/.test(text)) return { kind: 'time' };
  if (/(какое число|какая дата|какой сегодня день)/.test(text)) return { kind: 'date' };
  if (/(что ты умеешь|помощь|команды|справка)/.test(text)) return { kind: 'help' };
  if (/(какая температура|сколько градусов|температура дома|дома тепло|дома холодно)/.test(text)) return { kind: 'temperature' };
  if (/(что включено|что работает|какие устройства включены)/.test(text)) return { kind: 'what-on' };

  // Scenario by name: "запусти сценарий кино" / "сценарий доброе утро"
  if (/(сценари|запусти|включи режим|режим)/.test(text)) {
    const q = tokens(text.replace(/сценарий|сценари|запусти|включи|режим/g, ' '));
    let best = null;
    for (const scenario of scenarios) {
      const score = matchScore(q, scenario.name);
      if (score > 0 && (!best || score > best.score)) best = { scenario, score };
    }
    if (best) return { kind: 'scenario', scenario: best.scenario };
    if (/сценари/.test(text)) return { kind: 'scenario-not-found' };
  }

  const roomOf = (device) => rooms.find((r) => r.id === device.room_id);
  const findDevices = (queryText) => {
    const q = tokens(queryText);
    const typeHit = TYPE_WORDS.find(([re]) => re.test(queryText));
    const scored = devices.map((device) => {
      let score = matchScore(q, device.name);
      const room = roomOf(device);
      if (room) score += matchScore(q, room.name);
      if (typeHit && deviceKind(device) === typeHit[1]) score += 2;
      return { device, score };
    }).filter((x) => x.score >= 2).sort((a, b) => b.score - a.score);
    if (!scored.length) return [];
    const top = scored[0].score;
    // A room/type phrase ("свет в кухне") can legitimately mean several devices.
    return scored.filter((x) => x.score >= top - 1).map((x) => x.device);
  };

  // Brightness / temperature value
  m = text.match(/(яркость|температуру|температура|громкость).*?(\d{1,3})/)
    || text.match(/(?:на|до)\s+(\d{1,3})\s*(?:процент|градус)/);
  const wantsBrightness = /яркост|ярче|темнее|приглуши/.test(text);
  const wantsTemp = /температур|градус|теплее|холоднее|прохладнее/.test(text);
  if (wantsBrightness || wantsTemp) {
    const value = m ? Number(m[m.length - 1]) : null;
    const targets = findDevices(text).filter((d) => hasCapability(d, 'range', wantsBrightness ? 'brightness' : 'temperature'));
    const pool = targets.length ? targets : devices.filter((d) => hasCapability(d, 'range', wantsBrightness ? 'brightness' : 'temperature'));
    if (pool.length && (value !== null || /ярче|темнее|теплее|холоднее|прохладнее|приглуши/.test(text))) {
      const delta = /ярче|теплее/.test(text) ? 20 : /темнее|приглуши|холоднее|прохладнее/.test(text) ? -20 : 0;
      return {
        kind: 'range',
        instance: wantsBrightness ? 'brightness' : 'temperature',
        value,
        delta,
        devices: value === null && !targets.length ? pool.slice(0, 1) : (targets.length ? targets : pool.slice(0, 1)),
      };
    }
  }

  // On / off
  const turnOn = /^(включи|включить|зажги|запусти|открой|подними)/.test(text) || /\bвключи\b/.test(text);
  const turnOff = /^(выключи|выключить|погаси|закрой|опусти|останови)/.test(text) || /\bвыключи\b/.test(text);
  if (turnOn || turnOff) {
    if (/(все|всё|весь дом|все устройства)/.test(text)) {
      return { kind: 'power', on: turnOn, devices: devices.filter((d) => hasCapability(d, 'on_off')), all: true };
    }
    const bare = tokens(text.replace(/включи|выключи|включить|выключить/g, ' '));
    if (bare.length === 1 && /свет|ламп/.test(bare[0])) {
      const lights = devices.filter((d) => deviceKind(d) === 'light' && hasCapability(d, 'on_off'))
        .sort((a, b) => Number(isOnlineDevice(b)) - Number(isOnlineDevice(a)));
      if (lights.length) return { kind: 'power', on: turnOn, devices: lights };
    }
    const targets = findDevices(text).filter((d) => hasCapability(d, 'on_off'))
      .sort((a, b) => Number(isOnlineDevice(b)) - Number(isOnlineDevice(a)));
    if (targets.length) return { kind: 'power', on: turnOn, devices: targets };
    return { kind: 'device-not-found' };
  }

  return { kind: 'chat' };
}

function plural(n, forms) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
  return forms[2];
}

module.exports = { normalize, parseCommand, deviceKind, hasCapability, isOn, isOnlineDevice, plural };
