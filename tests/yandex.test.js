'use strict';

const assert = require('node:assert/strict');
const {
  authorizeUrl,
  tokenFromRedirect,
  isVerificationCodeUrl,
  tokenFromPageText,
  deviceActionBody,
  groupActionBody,
  actionResultError,
  streamUrlFromAction,
  friendlyApiError,
} = require('../app/lib/yandex');

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`ok ${passed} - ${name}`);
}

test('OAuth URL uses implicit token flow and forces consent', () => {
  const url = new URL(authorizeUrl('client-id'));
  assert.equal(url.origin + url.pathname, 'https://oauth.yandex.ru/authorize');
  assert.equal(url.searchParams.get('response_type'), 'token');
  assert.equal(url.searchParams.get('client_id'), 'client-id');
  assert.equal(url.searchParams.get('force_confirm'), 'yes');
  assert.equal(url.searchParams.get('scope'), 'iot:view iot:control');
});

test('OAuth token is captured automatically from redirect fragment', () => {
  assert.equal(
    tokenFromRedirect('https://oauth.yandex.ru/verification_code#access_token=y0__test-token-123&token_type=bearer'),
    'y0__test-token-123',
  );
  assert.equal(tokenFromRedirect('https://oauth.yandex.ru/authorize'), null);
  assert.equal(tokenFromRedirect('https://evil.example/#access_token=y0__test-token-123'), null);
});

test('verification page detection is strict', () => {
  assert.equal(isVerificationCodeUrl('https://oauth.yandex.ru/verification_code#access_token=x'), true);
  assert.equal(isVerificationCodeUrl('https://passport.yandex.ru/auth'), false);
  assert.equal(isVerificationCodeUrl('https://evil.example/verification_code'), false);
});

test('verification page text fallback extracts token without user copying', () => {
  assert.equal(tokenFromPageText('access_token = y0__abcdefghijklmnop'), 'y0__abcdefghijklmnop');
  assert.equal(tokenFromPageText('Ваш токен y0__abcdefghijklmnop'), 'y0__abcdefghijklmnop');
});

test('device action body matches Yandex API', () => {
  assert.deepEqual(
    deviceActionBody('lamp-1', { type: 'devices.capabilities.range', instance: 'brightness', value: 72 }),
    { devices: [{ id: 'lamp-1', actions: [{ type: 'devices.capabilities.range', state: { instance: 'brightness', value: 72 } }] }] },
  );
});

test('relative range action is preserved', () => {
  const body = deviceActionBody('tv-1', { type: 'devices.capabilities.range', instance: 'volume', value: 5, relative: true });
  assert.equal(body.devices[0].actions[0].state.relative, true);
});

test('group action body matches Yandex API', () => {
  assert.deepEqual(
    groupActionBody({ type: 'devices.capabilities.on_off', instance: 'on', value: false }),
    { actions: [{ type: 'devices.capabilities.on_off', state: { instance: 'on', value: false } }] },
  );
});

test('video stream action accepts HLS protocols', () => {
  const body = deviceActionBody('camera-1', {
    type: 'devices.capabilities.video_stream', instance: 'get_stream', value: { protocols: ['hls'] },
  });
  assert.deepEqual(body.devices[0].actions[0].state.value, { protocols: ['hls'] });
});

test('unsupported action is rejected before network', () => {
  assert.throws(
    () => deviceActionBody('lamp-1', { type: 'devices.capabilities.unknown', instance: 'x', value: true }),
    /не поддерживается/,
  );
});

test('per-device action error is surfaced', () => {
  assert.equal(actionResultError({
    devices: [{ capabilities: [{ state: { action_result: { status: 'ERROR', error_message: 'Device is offline' } } }] }],
  }), 'Device is offline');
  assert.equal(actionResultError({ devices: [{ capabilities: [{ state: { action_result: { status: 'DONE' } } }] }] }), null);
});

test('stream URL is read from action_result', () => {
  assert.equal(streamUrlFromAction({
    devices: [{ capabilities: [{ state: { action_result: { status: 'DONE', stream_url: 'https://example.test/live.m3u8' } } }] }],
  }), 'https://example.test/live.m3u8');
});

test('API errors are human readable and OAuth-specific', () => {
  assert.match(friendlyApiError(401, {}), /OAuth/);
  assert.match(friendlyApiError(403, {}), /разрешите доступ/);
  assert.match(friendlyApiError(500, {}), /временно недоступен/);
});


const { isNewerVersion, updateFromRelease } = require('../app/lib/updater');
test('auto-update compares versions and picks installer asset', () => {
  assert.equal(isNewerVersion('v1.2.0', '1.1.0'), true);
  assert.equal(isNewerVersion('1.1.0', '1.1.0'), false);
  assert.equal(isNewerVersion('1.0.9', '1.1.0'), false);
  const update = updateFromRelease({
    tag_name: 'v1.2.0', name: 'Release', body: 'notes',
    assets: [{ name: 'Yandex-Smart-Home-PC-Setup.exe', browser_download_url: 'https://github.com/x/y.exe', size: 123 }],
  }, '1.1.0');
  assert.equal(update.version, '1.2.0');
  assert.equal(update.size, 123);
  assert.equal(updateFromRelease({ tag_name: 'v1.2.0', assets: [] }, '1.1.0'), null);
});
test('station call and baby-monitor commands are validated', () => {
  const call = deviceActionBody('station-1', { type: 'devices.capabilities.quasar.server_action', instance: 'text_action', value: 'позвони на Станцию Мини' });
  assert.equal(call.devices[0].actions[0].state.value, 'позвони на Станцию Мини');
  const say = deviceActionBody('station-1', { type: 'devices.capabilities.quasar', instance: 'tts', value: { text: 'Привет' } });
  assert.equal(say.devices[0].actions[0].state.value.text, 'Привет');
  assert.throws(() => deviceActionBody('station-1', { type: 'devices.capabilities.quasar', instance: 'tts', value: { text: 'x'.repeat(101) } }));
});
console.log(`${passed} tests passed`);
