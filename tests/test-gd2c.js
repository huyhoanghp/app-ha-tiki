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

  // wipe + setup: onboarded, lastBackup rong, 2 tx (hom qua + hom nay)
  await page.evaluate((uid) => firebase.database().ref('users/' + uid + '/settings/onboarded').set(true), TEST_UID);
  await page.evaluate((uid) => firebase.database().ref('users/' + uid + '/settings/lastBackup').set(''), TEST_UID);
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

  // SG1: XP = 2 ngay*10 + 2 nap*15 = 50, Lv 1
  ok(await page.locator('#sg-card').isVisible(), 'SG1-1 sg-card visible');
  ok((await page.textContent('#sg-level')).trim() === 'Lv 1', 'SG1-2 level 1');
  const xpTxt = await page.textContent('#sg-xptext');
  ok(xpTxt.includes('50'), 'SG1-3 xp 50 shown: ' + xpTxt.trim());
  ok((await page.textContent('#sg-title')).includes('Heo'), 'SG1-4 tier name: ' + (await page.textContent('#sg-title')).trim());
  ok(await page.locator('#sg-pig svg').count() === 1, 'SG1-5 pig SVG in sg panel');
  ok(await page.locator('#hero-pig svg').count() === 1, 'SG1-6 pig SVG in hero (no emoji)');

  // SG2: them goal 2.000.000 -> done -> +100 + 90 mốc = 240 XP -> Lv 2
  await page.click('.bnav[data-tab="muctieu"]');
  await T(400);
  await page.click('#btn-goal-add');
  await T(300);
  await page.fill('#goal-name', 'Mua laptop');
  await page.fill('#goal-amount', '2000000');
  // chon icon khac
  await page.click('#goal-icons .goal-icon-btn:nth-child(4)');
  await page.click('#goal-form button[type="submit"]');
  await T(2500);
  ok((await page.textContent('#sg-level')).trim() === 'Lv 2', 'SG2-1 goal done -> Lv 2 (240 XP)');
  await page.click('.bnav[data-tab="tongquan"]');
  await T(400);
  await page.click('#btn-sg-detail');
  await T(400);
  const onBadges = await page.locator('#sg-badge-list .sgb-row.on').count();
  ok(onBadges >= 3, 'SG2-2 badges on >= 3: ' + onBadges);
  await page.click('#sg-close');

  // DB1: dream board view
  await page.click('.bnav[data-tab="muctieu"]');
  await T(400);
  await page.click('#goal-view button[data-v="dream"]');
  await T(400);
  const doneCards = await page.locator('#dream-done-grid .dream-card').count();
  ok(doneCards === 1, 'DB1-1 done goal in collection: ' + doneCards);
  const dreamTrophy = await page.locator('#dream-done-grid .dream-trophy').count();
  ok(dreamTrophy === 1, 'DB1-2 trophy badge on done card');

  // PK1: tao 2 hu
  await page.click('#btn-pocket-add');
  await T(300);
  await page.fill('#pocket-name', 'Du lich');
  await page.fill('#pocket-target', '1000000');
  await page.click('#pocket-form button[type="submit"]');
  await T(2000);
  await page.click('#btn-pocket-add');
  await T(300);
  await page.fill('#pocket-name', 'Mua sam');
  await page.click('#pocket-form button[type="submit"]');
  await T(2000);
  ok(await page.locator('#pocket-grid .pocket-card').count() === 2, 'PK1-1 two pockets');
  ok((await page.textContent('#pocket-unalloc')).includes('2.000.000'), 'PK1-2 unalloc 2.000.000');

  // PK2: nap 800k vao hu 1
  await page.locator('[data-pk-add]').first().click();
  await T(300);
  await page.fill('#pocket-move-amount', '800000');
  await page.click('#pocket-move-form button[type="submit"]');
  await T(2000);
  ok((await page.textContent('#pocket-grid')).includes('800.000'), 'PK2-1 pocket1 alloc 800k');
  ok((await page.textContent('#pocket-unalloc')).includes('1.200.000'), 'PK2-2 unalloc 1.200.000');
  // ke toan: khong tao giao dich moi, hero khong doi
  const txCount = await page.evaluate((uid) => firebase.database().ref('users/' + uid + '/transactions').once('value').then((s) => s.numChildren()), TEST_UID);
  ok(txCount === 2, 'PK2-3 transactions unchanged (2): ' + txCount);
  ok((await page.textContent('#hero-total')).includes('2.000.000'), 'PK2-4 hero unchanged');

  // PK3: chuyen 300k hu1 -> hu2
  await page.locator('[data-pk-transfer]').first().click();
  await T(300);
  await page.fill('#pocket-move-amount', '300000');
  await page.click('#pocket-move-form button[type="submit"]');
  await T(2000);
  const gridTxt = (await page.textContent('#pocket-grid')).replace(/\s+/g, ' ');
  ok(gridTxt.includes('500.000') && gridTxt.includes('300.000'), 'PK3-1 transfer 500k/300k');
  // PK4: rut 100k tu hu2
  await page.locator('[data-pk-take]').nth(1).click();
  await T(300);
  await page.fill('#pocket-move-amount', '100000');
  await page.click('#pocket-move-form button[type="submit"]');
  await T(2000);
  ok((await page.textContent('#pocket-unalloc')).includes('1.300.000'), 'PK4-1 unalloc 1.300.000 after take');
  ok(await page.locator('#pocket-log .pk-log-row').count() >= 3, 'PK4-2 log has entries');

  // PK5: vuot phan bo -> tu choi
  await page.locator('[data-pk-add]').first().click();
  await T(300);
  await page.fill('#pocket-move-amount', '2000000');
  await page.click('#pocket-move-form button[type="submit"]');
  await T(600);
  ok(await page.locator('#modal-pocket-move').isVisible(), 'PK5-1 modal stays open on over-alloc');
  await page.click('#pocket-move-cancel');
  await T(200);

  // DB2: sua goal them deadline qua han -> dream card warning
  await page.locator('#dream-done-grid .dream-card').first().click();
  await T(500);
  ok(await page.locator('#modal-goal').isVisible(), 'DB2-1 edit goal from dream card');
  await page.evaluate(() => {
    const el = document.getElementById('goal-deadline');
    el.dataset.iso = '2026-12-10';
    el.value = '10/12/2026';
  });
  await page.click('#goal-form button[type="submit"]');
  await T(2000);
  const ddlTxt = await page.textContent('#dream-done-grid');
  ok(ddlTxt.includes('Quá hạn'), 'DB2-2 overdue shown');

  // cleanup
  await page.evaluate((uid) => firebase.database().ref('users/' + uid + '/pockets').remove(), TEST_UID);
  await page.evaluate((uid) => firebase.database().ref('users/' + uid + '/pocketLog').remove(), TEST_UID);
  await page.evaluate((uid) => firebase.database().ref('users/' + uid + '/settings/goals').remove(), TEST_UID);
  await T(2000);

  ok(errors.length === 0, 'Z1 zero page errors' + (errors.length ? ': ' + errors.join('|') : ''));
  console.log('RESULT: ' + (fail === 0 ? 'PASS' : 'FAIL') + ' (' + pass + '/' + (pass + fail) + ')');
  await browser.close();
  process.exit(fail === 0 ? 0 : 1);
})().catch((e) => { console.error('ERR ' + e.message); process.exit(2); });
