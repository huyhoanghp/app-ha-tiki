const { chromium } = require('playwright');

const TEST_UID = 'quqm3QpfleNcsNP6JyP1zzLJGgi1';
const BASE = process.env.BASE_URL || 'http://localhost:8123';

if (!process.env.TEST_PASS) {
  console.log('SKIP: TEST_PASS not set');
  process.exit(0);
}

(async () => {
  const browser = await chromium.launch({
    headless: false, channel: 'chrome',
    ignoreDefaultArgs: ['--enable-automation'],
    args: ['--disable-blink-features=AutomationControlled', '--lang=en-US']
  });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 160)));
  let pass = 0, fail = 0;
  const ok = (c, n) => { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n); } };
  const T = (ms) => page.waitForTimeout(ms);

  await page.goto(BASE + '/index.html?nc=' + Date.now(), { waitUntil: 'domcontentloaded' });
  await T(2000);
  await page.fill('#login-email', 'hatiki.test.bot@gmail.com');
  await page.fill('#login-pass', process.env.TEST_PASS);
  await page.click('#login-btn');
  await T(4500);

  // wipe + seed: 2 tx nap 1tr (hom qua + hom nay)
  await page.evaluate((uid) => firebase.database().ref('users/' + uid + '/settings/onboarded').set(true), TEST_UID);
  await T(2200);
  await page.evaluate((uid) => {
    const upd = {};
    upd['transactions'] = null;
    upd['trash'] = null;
    upd['pockets'] = null;
    upd['pocketLog'] = null;
    upd['settings/goals'] = null;
    return firebase.database().ref('users/' + uid).update(upd);
  }, TEST_UID);
  await T(1500);
  const push = (tx) => page.evaluate((t) => firebase.database().ref('users/' + t.uid + '/transactions').push(t.tx), { uid: TEST_UID, tx });
  await push({ type: 'nap', denom: 500000, qty: 2, amount: 1000000, date: '2026-12-16', source: 'Tien luong', note: '', createdAt: '2026-12-16T00:00:00.000Z' });
  await push({ type: 'nap', denom: 500000, qty: 2, amount: 1000000, date: '2026-12-17', source: 'Tien luong', note: '', createdAt: '2026-12-17T00:00:00.000Z' });
  await T(2500);
  await page.evaluate(() => localStorage.removeItem('tk_scenarios'));

  // MC1: coach insights
  await page.click('.bnav[data-tab="phantich"]');
  await T(700);
  ok(await page.locator('#coach-list .coach-item').count() >= 1, 'MC1-1 coach items rendered');
  const coachTxt = (await page.textContent('#coach-list')).replace(/\s+/g, ' ');
  ok(coachTxt.includes('nguồn') || coachTxt.includes('Thử thách') || coachTxt.includes('thử thách'), 'MC1-2 coach content: ' + coachTxt.slice(0, 120));

  // FS1: simulator 2tr + 500k/tuan x 4 = 4tr
  ok(await page.locator('#fs-section, .fs-section').first().isVisible(), 'FS1-1 sim section visible');
  await page.fill('#fs-amount', '500000');
  await page.fill('#fs-periods', '4');
  await T(600);
  const res1 = (await page.textContent('#fs-result')).replace(/\s+/g, ' ');
  ok(res1.includes('4.000.000'), 'FS1-2 final 4.000.000: ' + res1.slice(0, 120));
  ok(await page.locator('#chart-sim').isVisible(), 'FS1-3 sim chart visible');

  // FS2: goal 5tr -> hit tai ky 6
  await page.click('.bnav[data-tab="muctieu"]');
  await T(400);
  await page.click('#btn-goal-add');
  await T(300);
  await page.fill('#goal-name', 'TestSim');
  await page.fill('#goal-amount', '5000000');
  await page.click('#goal-form button[type="submit"]');
  await T(2200);
  await page.click('.bnav[data-tab="phantich"]');
  await T(600);
  const xpBefore = await page.textContent('#sg-xptext');
  await page.fill('#fs-periods', '8');
  await page.click('#fs-goal');
  await T(300);
  await page.locator('#fs-goal-menu .combo-item', { hasText: 'TestSim' }).click();
  await T(600);
  const res2 = (await page.textContent('#fs-result')).replace(/\s+/g, ' ');
  ok(res2.includes('kỳ thứ 6'), 'FS2-1 goal hit period 6: ' + res2.slice(0, 140));

  // FS3: rut 1tr sau ky 2 -> 8 ky: 2tr + 4tr - 1tr = 5tr
  await page.fill('#fs-withdraw', '1000000');
  await page.fill('#fs-withdraw-after', '2');
  await T(600);
  const res3 = (await page.textContent('#fs-result')).replace(/\s+/g, ' ');
  ok(res3.includes('5.000.000') && res3.includes('kỳ thứ 2'), 'FS3-1 final 5.000.000 (withdraw at period 2): ' + res3.slice(0, 160));

  // FS4: luu kich ban -> localStorage, khong ghi DB
  await page.click('#btn-fs-save');
  await T(600);
  const scLen = await page.evaluate(() => (JSON.parse(localStorage.getItem('tk_scenarios') || '[]')).length);
  ok(scLen === 1, 'FS4-1 scenario saved in localStorage: ' + scLen);
  ok(await page.locator('#fs-scenarios .fs-sc-row').count() === 1, 'FS4-2 scenario row rendered');
  const txCount = await page.evaluate((uid) => firebase.database().ref('users/' + uid + '/transactions').once('value').then((s) => s.numChildren()), TEST_UID);
  ok(txCount === 2, 'FS4-3 transactions unchanged (2): ' + txCount);

  // WR1: wrapped modal 6 trang
  await page.click('#btn-wrapped');
  await T(500);
  ok(await page.locator('#modal-wrapped').isVisible(), 'WR1-1 wrapped modal open');
  ok(await page.locator('#wr-dots .ob-dot').count() === 6, 'WR1-2 six pages');
  await page.click('#wr-next');
  await page.click('#wr-next');
  await T(300);
  ok(await page.locator('#wr-dots .ob-dot.on').count() === 3, 'WR1-3 dots on = 3 after 2 next');
  const stageTxt = (await page.textContent('#wr-stage')).replace(/\s+/g, ' ');
  ok(stageTxt.includes('2.000.000'), 'WR1-4 month wrapped shows 2.000.000 nap: ' + stageTxt.slice(0, 140));

  // WR2: year range
  await page.click('#wr-range button[data-r="year"]');
  await T(500);
  const yearTxt = (await page.textContent('#wr-stage')).replace(/\s+/g, ' ');
  ok(yearTxt.includes('2026'), 'WR2-1 year wrapped renders 2026: ' + yearTxt.slice(0, 120));

  // WR3: privacy + share (on-device)
  await page.click('#wr-share-privacy button[data-v="badges"]');
  await T(300);
  ok(await page.locator('#wr-share-privacy button[data-v="badges"].on').count() === 1, 'WR3-1 privacy badges selected');
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'canShare', { value: undefined, configurable: true });
    Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
  });
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 8000 }), page.click('#btn-wr-share')]);
  ok(!!dl, 'WR3-2 story image download event');
  await page.click('#wr-close');
  await T(300);

  // XP khong doi sau toan bo mo phong
  await page.click('.bnav[data-tab="tongquan"]');
  await T(500);
  ok((await page.textContent('#sg-xptext')) === xpBefore, 'WR4-1 XP unchanged after simulation');

  // cleanup
  await page.evaluate((uid) => firebase.database().ref('users/' + uid + '/transactions').remove(), TEST_UID);
  await page.evaluate((uid) => firebase.database().ref('users/' + uid + '/settings/goals').remove(), TEST_UID);
  await page.evaluate(() => localStorage.removeItem('tk_scenarios'));
  await T(1500);

  ok(errors.length === 0, 'Z1 zero page errors' + (errors.length ? ': ' + errors.join('|') : ''));
  console.log('RESULT: ' + (fail === 0 ? 'PASS' : 'FAIL') + ' (' + pass + '/' + (pass + fail) + ')');
  await browser.close();
  process.exit(fail === 0 ? 0 : 1);
})().catch((e) => { console.error('ERR ' + e.message); process.exit(2); });
