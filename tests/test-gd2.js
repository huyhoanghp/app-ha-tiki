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
    await page.waitForTimeout(4000);

    // goals now live on Muc tieu tab (GD1 redesign)
    await page.click('.bnav[data-tab="muctieu"]');
    await page.waitForTimeout(500);

    // pre-cleanup leftover goals from previous runs
    for (let i = 0; i < 5; i++) {
      const n = await page.locator('[data-goal-del]').count();
      if (n === 0) break;
      await page.locator('[data-goal-del]').first().click();
      await page.waitForTimeout(400);
      await page.click('#confirm-yes');
      await page.waitForTimeout(900);
    }

    // ===== GOALS =====
    ok(await page.locator('#goal-list').isVisible(), 'G2-S1 goal section visible');
    ok((await page.textContent('#goal-list')).includes('Chưa có mục tiêu'), 'G2-S2 empty goal note');
    await page.click('#btn-goal-add');
    await page.waitForTimeout(300);
    await page.fill('#goal-name', 'Mua xe đạp');
    await page.fill('#goal-amount', '10000000');
    await page.click('#goal-form button[type="submit"]');
    await page.waitForTimeout(1200);
    const goalText = await page.textContent('#goal-list');
    ok(goalText.includes('Mua xe đạp'), 'G2-S3 goal card rendered: ' + goalText.slice(0, 60));
    ok(goalText.includes('64%') || goalText.includes('63%'), 'G2-S4 progress ~64% (6.392tr/10tr)');
    ok(goalText.includes('tuần nữa'), 'G2-S5 forecast shown');
    // confetti + done when target < total
    await page.click('#btn-goal-add');
    await page.waitForTimeout(300);
    await page.fill('#goal-name', 'Mục tiêu nhỏ');
    await page.fill('#goal-amount', '1000000');
    await page.click('#goal-form button[type="submit"]');
    await page.waitForTimeout(1500);
    ok(await page.locator('.confetti-wrap').count() > 0, 'G2-S6 confetti burst for reached goal');
    ok((await page.textContent('#goal-list')).includes('🏆'), 'G2-S7 reached trophy shown');
    // delete small goal
    const delBtns = page.locator('[data-goal-del]');
    await page.locator('.goal-card', { hasText: 'Mục tiêu nhỏ' }).locator('[data-goal-del]').click();
    await page.waitForTimeout(400);
    await page.click('#confirm-yes');
    await page.waitForTimeout(1000);
    ok(!(await page.textContent('#goal-list')).includes('Mục tiêu nhỏ'), 'G2-S8 goal deleted');

    // ===== HEATMAP =====
    ok(await page.locator('#hm-grid').isVisible(), 'G2-S9 heatmap visible');
    const hmCells = await page.locator('#hm-grid .hm-day:not(.hm-empty)').count();
    ok(hmCells >= 28 && hmCells <= 31, 'G2-S10 heatmap day cells: ' + hmCells);
    ok(await page.locator('#hm-grid .hm-today').count() === 1, 'G2-S11 today ring');
    // Nov 2 has rút (Ăn sáng 50k) — navigate to Nov 2026
    await page.click('#hm-prev');
    await page.waitForTimeout(300);
    const hmTitle = await page.textContent('#hm-title');
    ok(hmTitle.includes('12/2026') || hmTitle.includes('11/2026'), 'G2-S12 hm title: ' + hmTitle.trim());

    // ===== ANALYSIS (phantich tab) =====
    await page.click('.bnav[data-tab="phantich"]');
    await page.waitForTimeout(1000);
    const anaSrc = await page.textContent('#ana-src-top');
    ok(anaSrc.includes('Kiểm kê đầu kỳ'), 'G2-S13 source top: ' + anaSrc.slice(0, 60));
    const anaPur = await page.textContent('#ana-pur-top');
    ok(anaPur.includes('Ăn sáng'), 'G2-S14 purpose top: ' + anaPur.slice(0, 60));
    const srcChart = await page.evaluate(() => { const c = window.Chart.getChart('chart-src'); return c ? c.data.labels.length : 0; });
    ok(srcChart >= 1, 'G2-S15 doughnut src datasets: ' + srcChart);

    // ===== BACKUP =====
    await page.click('#btn-settings');
    await page.waitForTimeout(400);
    const downloadPromise = page.waitForEvent('download');
    await page.click('#btn-backup');
    const download = await downloadPromise;
    const path = await download.path();
    ok(!!path, 'G2-S16 backup downloaded');
    const fs = require('fs');
    const backup = JSON.parse(fs.readFileSync(path, 'utf8'));
    ok(backup.app === 'tietkiem' && Object.keys(backup.transactions).length === 10, 'G2-S17 backup content: 10 tx, app=tietkiem');
    ok(!!backup.settings && Array.isArray(backup.settings.goals), 'G2-S18 backup has settings+goals');

    // ===== APP LOCK =====
    await page.locator('#st-lock').scrollIntoViewIfNeeded();
    await page.click('#st-lock');
    await page.waitForTimeout(500);
    // PIN setup modal appears (2 inputs)
    await page.fill('#pin-input', '2468');
    await page.fill('#pin-input2', '2468');
    await page.click('#pin-ok');
    await page.waitForTimeout(600);
    ok(await page.locator('#st-lock').isChecked(), 'G2-S19 lock enabled after PIN setup');
    await page.click('#st-cancel');
    await page.waitForTimeout(300);
    // leave & return -> lock screen
    await page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); });
    // simulate: hidden then visible
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { value: true, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.waitForTimeout(2600);
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { value: false, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.waitForTimeout(600);
    ok(await page.locator('#lock-screen').isVisible(), 'G2-S20 lock screen shown after return');
    await page.click('#btn-unlock');
    await page.waitForTimeout(500);
    await page.fill('#pin-input', '2468');
    await page.click('#pin-ok');
    await page.waitForTimeout(700);
    ok(await page.locator('#lock-screen').isHidden(), 'G2-S21 unlocked with PIN');
    // wrong PIN keeps locked
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { value: true, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.waitForTimeout(2600);
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { value: false, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.waitForTimeout(500);
    await page.click('#btn-unlock');
    await page.waitForTimeout(400);
    await page.fill('#pin-input', '9999');
    await page.click('#pin-ok');
    await page.waitForTimeout(600);
    ok(await page.locator('#lock-screen').isVisible(), 'G2-S22 wrong PIN keeps locked');
    // unlock again to continue
    await page.click('#btn-unlock');
    await page.waitForTimeout(400);
    await page.fill('#pin-input', '2468');
    await page.click('#pin-ok');
    await page.waitForTimeout(600);
    // disable lock
    await page.click('#btn-settings');
    await page.waitForTimeout(400);
    await page.locator('#st-lock').scrollIntoViewIfNeeded();
    await page.click('#st-lock');
    await page.waitForTimeout(500);
    ok(!(await page.locator('#st-lock').isChecked()), 'G2-S23 lock disabled');
    await page.click('#st-cancel');
    await page.waitForTimeout(300);

    // verify data intact
    await page.click('.bnav[data-tab="tongquan"]');
    await page.waitForTimeout(600);
    ok((await page.textContent('#hero-total')).trim() === '6.392.000 ₫', 'G2-S24 data intact');

    // cleanup test goal
    await page.click('.bnav[data-tab="muctieu"]');
    await page.waitForTimeout(500);
    const hasGoal = (await page.textContent('#goal-list')).includes('Mua xe đạp');
    if (hasGoal) {
      await page.locator('.goal-card', { hasText: 'Mua xe đạp' }).locator('[data-goal-del]').click();
      await page.waitForTimeout(400);
      await page.click('#confirm-yes');
      await page.waitForTimeout(800);
    }
    ok(!(await page.textContent('#goal-list')).includes('Mua xe đạp'), 'G2-S25 goal cleaned up');

    log('console errors: ' + (errors.length ? errors.join(' || ') : 'NONE'));
    ok(errors.length === 0, 'G2-S26 zero console errors');
    console.log('RESULT: ' + (fail === 0 ? 'PASS' : 'FAIL') + ' (' + pass + '/' + (pass + fail) + ')');
    if (fail > 0) await page.screenshot({ path: 'C:/Users/NGUYEN~1/AppData/Local/Temp/codev/gd2-fail.png' });
  } catch (e) {
    console.log('RESULT: ERROR — ' + e.message);
    if (errors.length) console.log('console errors: ' + errors.join(' || '));
    try { await page.screenshot({ path: 'C:/Users/NGUYEN~1/AppData/Local/Temp/codev/gd2-err.png' }); } catch (e2) {}
  } finally {
    await browser.close();
  }
})();
