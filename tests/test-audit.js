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
  const txCount = () => page.evaluate((uid) => firebase.database().ref('users/' + uid + '/transactions').once('value').then((s) => s.numChildren()), TEST_UID);

  await page.goto(BASE + '/index.html?nc=' + Date.now(), { waitUntil: 'domcontentloaded' });
  await T(2000);
  await page.fill('#login-email', 'hatiki.test.bot@gmail.com');
  await page.fill('#login-pass', process.env.TEST_PASS);
  await page.click('#login-btn');
  await T(4500);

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

  // AU1: tao goal roi luu settings -> goal phai con nguyen
  await page.click('.bnav[data-tab="muctieu"]');
  await T(400);
  await page.click('#btn-goal-add');
  await T(300);
  await page.fill('#goal-name', 'AuditGoal');
  await page.fill('#goal-amount', '3000000');
  await page.click('#goal-form button[type="submit"]');
  await T(2200);
  await page.click('.bnav[data-tab="canhan"]');
  await T(300);
  await page.click('#me-settings');
  await T(400);
  await page.click('#settings-form button[type="submit"]');
  await T(2500);
  const goalsAfter = await page.evaluate((uid) => firebase.database().ref('users/' + uid + '/settings/goals').once('value').then((s) => s.numChildren()), TEST_UID);
  ok(goalsAfter === 1, 'AU1-1 goals survive settings save: ' + goalsAfter);
  const obAfter = await page.evaluate((uid) => firebase.database().ref('users/' + uid + '/settings/onboarded').once('value').then((s) => s.val()), TEST_UID);
  ok(obAfter === true, 'AU1-2 onboarded flag survives settings save: ' + obAfter);
  const heroA1 = (await page.textContent('#hero-total')).trim();
  ok(heroA1 === '2.000.000 ₫', 'AU1-3 hero intact after settings save: ' + heroA1);

  // AU2: normalize coerce - push tx amount dang string -> khong cong chuoi
  await page.evaluate((uid) => firebase.database().ref('users/' + uid + '/transactions').push({ type: 'nap', denom: '100000', qty: '1', amount: '100000', date: '2026-12-17', source: 'Bonus', note: '', createdAt: '2026-12-17T12:00:00.000Z' }), TEST_UID);
  await T(2200);
  const heroA2 = (await page.textContent('#hero-total')).trim();
  ok(heroA2 === '2.100.000 ₫', 'AU2-1 string amounts coerced: ' + heroA2);

  // AU3: double-submit quick -> chi 1 tx
  const before = await txCount();
  await page.click('#fab-add');
  await T(400);
  await page.fill('#q-amount', '50000');
  await page.evaluate(() => {
    const f = document.getElementById('quick-form');
    f.dispatchEvent(new Event('submit', { cancelable: true }));
    f.dispatchEvent(new Event('submit', { cancelable: true }));
    f.dispatchEvent(new Event('submit', { cancelable: true }));
  });
  await T(2500);
  const after = await txCount();
  ok(after - before === 1, 'AU3-1 triple dispatch creates only 1 tx: ' + (after - before));

  // AU4: ESC dong modal
  await page.click('#fab-add');
  await T(300);
  await page.keyboard.press('Escape');
  await T(300);
  ok(await page.locator('#modal-quick').isHidden(), 'AU4-1 ESC closes quick modal');

  // AU5: trash entry khong co field id + restore OK
  await page.click('.bnav[data-tab="canhan"]');
  await T(300);
  await page.click('#me-history');
  await T(600);
  await page.locator('#detail-body [data-del]').first().click();
  await T(2000);
  const trashEntry = await page.evaluate((uid) => firebase.database().ref('users/' + uid + '/trash').once('value').then((s) => s.val()), TEST_UID);
  const trashKeys = trashEntry ? Object.keys(trashEntry) : [];
  ok(trashKeys.length === 1 && trashEntry[trashKeys[0]].id === undefined, 'AU5-1 trash entry has no redundant id field');
  ok(await txCount() === after - 1, 'AU5-2 tx removed after trash: ' + await txCount());
  const toastUndo = page.locator('#toast-undo');
  if (await toastUndo.count()) {
    await toastUndo.click();
    await T(2000);
    ok(await txCount() === after, 'AU5-3 undo restores tx');
  }

  // AU6: restoreAll co pockets
  await page.evaluate((uid) => firebase.database().ref('users/' + uid + '/pockets').set({ pk1: { name: 'TestH', icon: '🏦', color: 'blue', target: 100000, alloc: 50000, createdAt: '2026-12-17T00:00:00.000Z' } }), TEST_UID);
  await T(2000);
  const pocketsNow = await page.evaluate((uid) => firebase.database().ref('users/' + uid + '/pockets').once('value').then((s) => s.val()), TEST_UID);
  await page.evaluate(async (payload) => {
    const data = { app: 'tietkiem', settings: { onboarded: true }, transactions: {}, pockets: payload.pockets };
    await store.restoreAll(data);
  }, { pockets: pocketsNow });
  await T(2500);
  const pkAfter = await page.evaluate((uid) => firebase.database().ref('users/' + uid + '/pockets').once('value').then((s) => s.val()), TEST_UID);
  ok(pkAfter && pkAfter.pk1 && pkAfter.pk1.name === 'TestH', 'AU6-1 restoreAll keeps pockets');

  // AU7: bell version chi 1 lan
  await page.evaluate(() => localStorage.removeItem('tk_seenver'));
  await page.reload();
  await T(3000);
  const badge1 = await page.evaluate(() => {
    const b = document.getElementById('bell-badge');
    return b && !b.classList.contains('hidden');
  });
  ok(badge1, 'AU7-1 bell badge visible with unseen version');
  await page.click('#btn-bell');
  await T(500);
  await page.click('#bell-close');
  await T(400);
  const badge2 = await page.evaluate(() => {
    const b = document.getElementById('bell-badge');
    const n = (computeNotifications().filter((x) => x.indexOf('v6') === -1)).length;
    return { hidden: b.classList.contains('hidden'), items: computeNotifications().length };
  });
  ok(badge2.items >= 0 && (await page.evaluate(() => localStorage.getItem('tk_seenver'))) === '6.1', 'AU7-2 version marked seen after opening bell');

  // cleanup
  await page.evaluate((uid) => {
    const upd = {};
    upd['transactions'] = null;
    upd['trash'] = null;
    upd['pockets'] = null;
    upd['pocketLog'] = null;
    upd['settings/goals'] = null;
    return firebase.database().ref('users/' + uid).update(upd);
  }, TEST_UID);
  await page.evaluate(() => localStorage.removeItem('tk_scenarios'));
  await T(1500);

  ok(errors.length === 0, 'Z1 zero page errors' + (errors.length ? ': ' + errors.join('|') : ''));
  console.log('RESULT: ' + (fail === 0 ? 'PASS' : 'FAIL') + ' (' + pass + '/' + (pass + fail) + ')');
  await browser.close();
  process.exit(fail === 0 ? 0 : 1);
})().catch((e) => { console.error('ERR ' + e.message); process.exit(2); });
