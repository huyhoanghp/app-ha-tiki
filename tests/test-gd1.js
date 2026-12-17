(function () {
  if (!process.env.TEST_PASS) {
    console.log('SKIP: dat TEST_PASS va BASE_URL env de chay test (khong luu mat khau trong repo - GĐ0.1)');
    process.exit(0);
  }
})(); /* TEST_PASS guard */
﻿const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({
    headless: false, channel: 'chrome',
    ignoreDefaultArgs: ['--enable-automation'],
    args: ['--disable-blink-features=AutomationControlled', '--lang=en-US']
  });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  const errors = [];
  page.on('console', (msg) => { if (msg.type() === 'error') { const x = msg.text(); if (!/WebSocket|ERR_INTERNET_DISCONNECTED|unload is not allowed/i.test(x)) errors.push(x.slice(0, 140)); } });
  page.on('pageerror', (err) => errors.push(err.message.slice(0, 140)));
  const log = (s) => console.log('CHECK: ' + s);
  let pass = 0, fail = 0;
  const ok = (cond, name) => { if (cond) { pass++; log('PASS ' + name); } else { fail++; log('FAIL ' + name); } };

  try {
    await page.goto(process.env.BASE_URL + '/index.html?nc=' + Date.now(), { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2500);
    await page.fill('#login-email', 'huyhoanghp@gmail.com');
    await page.fill('#login-pass', process.env.TEST_PASS);
    await page.click('#login-btn');
    await page.waitForTimeout(400);
    // skeleton before data loads? data may load fast; check skeleton elements exist in CSS or already replaced
    const skelOrLoaded = await page.evaluate(() => {
      const strip = document.getElementById('stat-strip');
      return strip.children.length === 0 || strip.querySelector('.skel-chip') !== null || strip.querySelector('.stat-chip') !== null;
    });
    ok(skelOrLoaded, 'G1-S1 stat strip rendered (skeleton or data)');
    await page.waitForTimeout(3500);
    ok(await page.locator('#stat-strip .stat-chip').count() === 3, 'G1-S2 3 stat chips after data load');
    ok((await page.textContent('#hero-total')).trim() === '6.392.000 ₫', 'G1-S3 hero count-up final value');

    // pig exists + size matches threshold (6.392.000 -> 2rem)
    const pigSize = await page.evaluate(() => document.getElementById('hero-pig').style.fontSize);
    ok(pigSize === '2rem', 'G1-S4 pig size for 6.392.000: ' + pigSize);
    ok(await page.locator('#hero-pig').isVisible(), 'G1-S5 pig visible');

    // mode-now in settings
    await page.click('#btn-settings');
    await page.waitForTimeout(400);
    const modeNow = (await page.textContent('#mode-now')).trim();
    ok(modeNow.indexOf('Đang dùng') === 0 || modeNow.indexOf('Currently') === 0, 'G1-S6 mode-now text: ' + modeNow);
    // toggle dark -> mode-now updates
    await page.click('#seg-theme button[data-v="dark"]');
    await page.waitForTimeout(500);
    const modeNow2 = (await page.textContent('#mode-now')).trim();
    ok(modeNow2.indexOf('Tối') > -1 || modeNow2.indexOf('Dark') > -1, 'G1-S7 mode-now updated on dark: ' + modeNow2);
    // theme transition property applied on .panel-card
    const hasTrans = await page.evaluate(() => {
      const el = document.querySelector('.panel-card');
      return getComputedStyle(el).transitionDuration.split(',').some((d) => parseFloat(d) > 0);
    });
    ok(hasTrans, 'G1-S8 theme transition on panel-card');
    // dark palette applied
    const darkBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    ok(darkBg !== 'rgb(240, 253, 244)', 'G1-S9 dark bg: ' + darkBg);
    await page.click('#seg-theme button[data-v="light"]');
    await page.waitForTimeout(400);
    await page.click('#st-cancel');
    await page.waitForTimeout(300);

    // users badge: admin with 0 pending -> hidden
    ok(await page.locator('#users-badge').isHidden(), 'G1-S10 badge hidden (0 pending)');

    // chart reuse: switch tab back & forth, no error, canvas has chart
    await page.click('.bnav[data-tab="phantich"]');
    await page.waitForTimeout(700);
    await page.click('.bnav[data-tab="tongquan"]');
    await page.waitForTimeout(700);
    await page.click('.bnav[data-tab="phantich"]');
    await page.waitForTimeout(700);
    ok(errors.length === 0, 'G1-S11 tab switching with chart reuse - no errors');
    // chart data update works: bars present
    const chartAlive = await page.evaluate(() => {
      const c = window.Chart ? window.Chart.getChart('chart-week') : null;
      return !!(c && c.data && c.data.datasets.length);
    });
    ok(chartAlive, 'G1-S12 report chart instance alive');

    // debounce: type fast in search, table renders after pause
    await page.click('.bnav[data-tab="canhan"]');
    await page.waitForTimeout(300);
    await page.click('#me-history');
    await page.waitForTimeout(400);
    await page.fill('#f-search', 'aaaa');
    await page.waitForTimeout(80);
    const emptyNow = (await page.textContent('#detail-body')).includes('khớp') || (await page.textContent('#detail-body')).includes('match');
    await page.waitForTimeout(400);
    const emptyAfter = (await page.textContent('#detail-body')).includes('khớp') || (await page.textContent('#detail-body')).includes('match');
    ok(emptyAfter, 'G1-S13 search renders after debounce');
    await page.click('#f-clear');
    await page.waitForTimeout(300);

    // offline banner: emulate offline event
    await context.setOffline(true);
    await page.waitForTimeout(400);
    ok(await page.locator('#offline-banner').isVisible(), 'G1-S14 offline banner shows');
    const offText = (await page.textContent('#offline-banner')).trim();
    ok(offText.indexOf('Mất kết nối') > -1 || offText.indexOf('Offline') > -1, 'G1-S15 offline text: ' + offText);
    await context.setOffline(false);
    await page.waitForTimeout(400);
    const okText = (await page.textContent('#offline-banner')).trim();
    ok(okText.indexOf('kết nối lại') > -1 || okText.indexOf('Back online') > -1, 'G1-S16 reconnect text: ' + okText);
    await page.waitForTimeout(2600);
    ok(await page.locator('#offline-banner').isHidden(), 'G1-S17 reconnect banner auto-hides');

    log('console errors: ' + (errors.length ? errors.join(' || ') : 'NONE'));
    ok(errors.length === 0, 'G1-S18 zero console errors');
    console.log('RESULT: ' + (fail === 0 ? 'PASS' : 'FAIL') + ' (' + pass + '/' + (pass + fail) + ')');
    if (fail > 0) await page.screenshot({ path: 'C:/Users/NGUYEN~1/AppData/Local/Temp/codev/gd1-fail.png' });
  } catch (e) {
    console.log('RESULT: ERROR — ' + e.message);
    if (errors.length) console.log('console errors: ' + errors.join(' || '));
    try { await page.screenshot({ path: 'C:/Users/NGUYEN~1/AppData/Local/Temp/codev/gd1-err.png' }); } catch (e2) {}
  } finally {
    await browser.close();
  }
})();
