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

  // wipe + setup
  await page.evaluate((uid) => firebase.database().ref('users/' + uid + '/settings/onboarded').set(true), TEST_UID);
  await T(2200);
  await page.evaluate((uid) => firebase.database().ref('users/' + uid).child('transactions').remove(), TEST_UID);
  await page.evaluate((uid) => firebase.database().ref('users/' + uid).child('trash').remove(), TEST_UID);
  await T(1500);
  await page.evaluate((arg) => firebase.database().ref('users/' + arg.uid + '/transactions').push(arg.tx), {
    uid: TEST_UID, tx: { type: 'nap', denom: 500000, qty: 2, amount: 1000000, date: '2026-12-15', source: 'Tien luong', note: '', createdAt: '2026-12-15T00:00:00.000Z' }
  });
  await T(2500);

  // N1: bottom nav 5 buttons
  ok(await page.locator('.bottom-nav .bnav').count() === 5, 'N1 bottom nav has 5 buttons');
  // N2: tongquan active by default
  ok(await page.locator('#tab-tongquan.active').count() === 1, 'N2 tongquan active');
  ok(await page.locator('.bnav-fab').isVisible(), 'N3 FAB visible');
  // N4: hero + stat strip
  ok((await page.textContent('#hero-total')).includes('1.000.000'), 'N4 hero 1.000.000');
  ok(await page.locator('#stat-strip .stat-chip').count() === 3, 'N5 stat strip 3 chips');
  // N6: quick entry via FAB
  await page.click('#fab-add');
  await T(400);
  ok(await page.locator('#modal-quick').isVisible(), 'G1-1 quick modal opens');
  await page.fill('#q-amount', '50000');
  await page.click('#q-save');
  await T(2500);
  ok((await page.textContent('#hero-total')).includes('1.050.000'), 'G1-2 quick nap 50k -> 1.050.000');
  // G1-3: quick last hint + reuse
  await page.click('#fab-add');
  await T(300);
  ok(await page.locator('#q-reuse').count() === 1, 'G1-3 last-quick hint shows');
  await page.click('#q-cancel');
  // G1-4: quick RUT mode
  await page.click('#fab-add');
  await T(200);
  await page.click('#q-seg button[data-v="rut"]');
  await T(150);
  ok(await page.locator('#q-purpose-wrap').isVisible() && !(await page.locator('#q-source-wrap').isVisible()), 'G1-4 rut mode shows purpose');
  await page.fill('#q-amount', '30000');
  await page.click('#q-save');
  await T(2500);
  ok((await page.textContent('#hero-total')).includes('1.020.000'), 'G1-5 quick rut 30k -> 1.020.000');

  // G2: delete -> undo toast -> restore
  await page.click('.bnav[data-tab="canhan"]');
  await T(300);
  await page.click('#me-history');
  await T(400);
  ok(await page.locator('#tab-chitiet.active').count() === 1, 'G2-1 chitiet reachable from me');
  const delCount = await page.locator('[data-del]').count();
  ok(delCount === 3, 'G2-2 three tx rows');
  await page.locator('[data-del]').first().click();
  await T(800);
  ok(await page.locator('#toast-undo').count() === 1, 'G2-3 undo button in toast');
  const afterDel = await page.textContent('#hero-total');
  await page.click('#toast-undo');
  await T(2500);
  const afterUndo = await page.textContent('#hero-total');
  ok(afterDel !== afterUndo && afterUndo.includes('1.020.000'), 'G2-4 undo restores total (' + afterUndo.trim() + ')');

  // G3: delete -> wait toast expiry -> trash -> restore
  await page.locator('[data-del]').first().click();
  await T(7000);
  ok(await page.locator('#toast.hidden').count() === 1, 'G3-1 toast auto-hides after 6s');
  await page.click('.bnav[data-tab="canhan"]');
  await T(300);
  await page.click('#me-trash');
  await T(800);
  ok(await page.locator('#trash-list .trash-row').count() === 1, 'G3-2 trash has 1 item');
  await page.click('[data-trash-restore]');
  await T(2500);
  ok((await page.textContent('#hero-total')).includes('1.020.000'), 'G3-3 trash restore works');
  await page.click('#trash-close');
  await T(3400);

  // G4: tabs muctieu + phantich
  await page.click('.bnav[data-tab="muctieu"]');
  await T(400);
  ok(await page.locator('#tab-muctieu.active').count() === 1 && await page.locator('#hm-grid').isVisible(), 'G4-1 muctieu tab with heatmap');
  await page.click('.bnav[data-tab="phantich"]');
  await T(1200);
  ok(await page.locator('#tab-phantich.active').count() === 1, 'G4-2 phantich tab active');
  const canvasCount = await page.locator('#tab-phantich canvas').count();
  ok(canvasCount >= 5, 'G4-3 phantich has ' + canvasCount + ' canvases');
  // G5: canhan profile
  await page.click('.bnav[data-tab="canhan"]');
  await T(300);
  ok((await page.textContent('#me-name')).length > 0, 'G5-1 me tab shows name');

  // G6: bell
  await page.click('#btn-bell');
  await T(400);
  ok(await page.locator('#modal-bell').isVisible() && await page.locator('#bell-list .bell-row').count() >= 1, 'G6-1 bell modal with items');
  await page.click('#bell-close');

  // G7: onboarding for empty new state
  await page.evaluate((uid) => firebase.database().ref('users/' + uid + '/settings/onboarded').set(false), TEST_UID);
  await page.evaluate((uid) => firebase.database().ref('users/' + uid + '/transactions').remove(), TEST_UID);
  await T(3000);
  ok(await page.locator('#modal-onboarding').isVisible(), 'G7-1 onboarding appears when empty + not onboarded');
  await page.click('#ob-skip');
  await T(2000);
  const obFlag = await page.evaluate((uid) => firebase.database().ref('users/' + uid + '/settings/onboarded').once('value').then((s) => s.val()), TEST_UID);
  ok(obFlag === true, 'G7-2 skip sets onboarded=true');

  ok(errors.length === 0, 'Z1 zero page errors' + (errors.length ? ': ' + errors.join('|') : ''));
  console.log('RESULT: ' + (fail === 0 ? 'PASS' : 'FAIL') + ' (' + pass + '/' + (pass + fail) + ')');
  await browser.close();
  process.exit(fail === 0 ? 0 : 1);
})().catch((e) => { console.error('ERR ' + e.message); process.exit(2); });
