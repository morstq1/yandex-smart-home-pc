'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('../../.test-deps/node_modules/playwright-core');

(async () => {
  const browser = await chromium.launch({
    executablePath: `${process.env.HOME}/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu'],
  });
  const page = await browser.newPage({ viewport: { width: 1380, height: 900 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('pageerror', (error) => errors.push(error.message));
  const fixture = require('node:fs').readFileSync(path.resolve(__dirname, 'fixture-home.js'), 'utf8');
  await page.addInitScript(`${fixture}
    window.yandexHome = {
      bootstrap: async () => ({ appName: 'Дом с Алисой для ПК', version: '1.1.1', platform: 'win32', signedIn: true, settings: {} }),
      saveSettings: async (patch) => patch,
      login: async () => ({ ok: true }), logout: async () => ({ ok: true }),
      loadHome: async () => structuredClone(window.YANDEX_HOME_FIXTURE),
      loadDevice: async () => ({}), loadGroup: async () => ({}),
      deviceAction: async () => ({ ok: true }), groupAction: async () => ({ ok: true }),
      runScenario: async () => ({ ok: true }), deleteDevice: async () => ({ ok: true }),
      openExternal: async () => ({ ok: true }),
      checkUpdate: async () => ({ current: '1.1.1', update: null }),
      installUpdate: async () => ({ ok: true }), onUpdateProgress: () => {},
      minimize: async () => {}, toggleMaximize: async () => false,
      close: async () => {}, quit: async () => {},
      onRefreshRequest: () => {}, onWindowState: () => {}, openAssistant: async () => ({}), assistantSettings: async () => ({ baseUrl: 'https://api.groq.com/openai/v1', model: 'm', hasKey: false }), saveAssistantSettings: async () => ({ hasKey: true }),
    };`);
  const url = `file://${path.resolve(__dirname, '../app/renderer/index.html')}`;
  await page.goto(url);
  await page.waitForSelector('.device-card, .scenario-card');
  assert.match(await page.locator('body').innerText(), /Яндекс подключён/);
  assert.doesNotMatch(await page.locator('body').innerText(), /Демо/);
  assert.equal(await page.locator('.summary-card').count(), 4);
  await page.screenshot({ path: path.resolve(__dirname, '../screenshots/home-dark.png') });

  await page.click('.side-nav__item[data-view="devices"]');
  await page.waitForSelector('.device-card');
  assert.ok(await page.locator('.device-card').count() >= 12);
  await page.screenshot({ path: path.resolve(__dirname, '../screenshots/devices-dark.png') });

  await page.click('.device-card[data-id="lamp-main"] h3');
  await page.waitForSelector('.detail-sheet.is-open');
  assert.match(await page.locator('.detail-sheet').innerText(), /Цвет света/);
  assert.equal(await page.locator('.color-dot').count(), 12);
  await page.waitForTimeout(650);
  await page.screenshot({ path: path.resolve(__dirname, '../screenshots/detail-lamp-dark.png') });

  const before = await page.locator('.detail-power strong').innerText();
  await page.click('.detail-power .switch');
  await page.waitForTimeout(350);
  const after = await page.locator('.detail-power strong').innerText();
  assert.notEqual(before, after);

  await page.click('[data-action="close-detail"]');
  await page.click('.side-nav__item[data-view="scenarios"]');
  await page.waitForSelector('.scenario-card');
  assert.equal(await page.locator('.scenario-card').count(), 5);
  await page.click('.scenario-card[data-id="evening"]');
  await page.waitForTimeout(900);
  assert.match(await page.locator('body').innerText(), /Сценарий «Вечерний свет» запущен/);
  await page.screenshot({ path: path.resolve(__dirname, '../screenshots/scenarios-dark.png') });

  await page.fill('#searchInput', 'чайник');
  await page.waitForTimeout(250);
  assert.match(await page.locator('#content').innerText(), /Чайник/);
  await page.fill('#searchInput', '');

  await page.click('.side-nav__item[data-view="settings"]');
  await page.waitForSelector('.settings-card');
  assert.match(await page.locator('#content').innerText(), /Сила Liquid Glass/);
  await page.screenshot({ path: path.resolve(__dirname, '../screenshots/settings-dark.png') });

  await page.click('[data-action="setting-segment"][data-setting="theme"][data-value="light"]');
  await page.waitForTimeout(350);
  assert.equal(await page.evaluate(() => document.body.dataset.theme), 'light');
  await page.click('.side-nav__item[data-view="home"]');
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.resolve(__dirname, '../screenshots/home-light.png') });

  const overflow = await page.evaluate(() => ({
    body: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    content: document.querySelector('#content').scrollWidth - document.querySelector('#content').clientWidth,
  }));
  assert.ok(overflow.body <= 1, `horizontal body overflow ${overflow.body}`);
  assert.ok(overflow.content <= 12, `horizontal content overflow ${overflow.content}`);
  assert.deepEqual(errors, []);
  await browser.close();
  console.log('UI QA passed: home, devices, detail, toggle, scenarios, search, settings, light theme, no console errors');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
