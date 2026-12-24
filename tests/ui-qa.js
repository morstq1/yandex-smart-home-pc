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
  const url = `file://${path.resolve(__dirname, '../app/renderer/index.html')}?demo=1`;
  await page.goto(url);
  await page.waitForSelector('.device-card, .scenario-card');
  assert.match(await page.locator('body').innerText(), /Демо-режим/);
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
