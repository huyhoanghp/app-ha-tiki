const { chromium } = require('playwright');
const fs = require('fs');
const os = require('os');
const path = require('path');

const TEST_UID = 'quqm3QpfleNcsNP6JyP1zzLJGgi1';

(async () => {
  const browser = await chromium.launch({
    headless: false, channel: 'chrome',
    ignoreDefaultArgs: ['--enable-automation'],
    args: ['--disable-blink-features=AutomationControlled', '--lang=en-US']
  });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 120)));
  let pass = 0, fail = 0;
  const ok = (c, n) => { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n); } };

  await page.goto(process.env.BASE_URL + '/index.html?nc=' + Date.now(), { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  await page.fill('#login-email', 'hatiki.test.bot@gmail.com');
  await page.fill('#login-pass', 'TestHATiki#2026x');
  await page.click('#login-btn');
  await page.waitForTimeout(4500);

  await page.evaluate((uid) => firebase.database().ref('users/' + uid + '/transactions').remove(), TEST_UID);
  await page.waitForTimeout(1800);
  const push = (tx) => page.evaluate((t) => firebase.database().ref('users/' + t.uid + '/transactions').push(t.tx), { uid: TEST_UID, tx });
  const seed = [
    { type: 'nap', denom: 500000, qty: 2, amount: 1000000, date: '2026-12-01', source: 'Tiền lương', note: '', createdAt: '2026-12-01T00:00:00.000Z' },
    { type: 'nap', denom: 200000, qty: 1, amount: 200000, date: '2026-12-05', source: 'Thưởng', note: '', createdAt: '2026-12-05T00:00:00.000Z' },
    { type: 'rut', denom: 100000, qty: 1, amount: 100000, date: '2026-12-10', purpose: 'Ăn sáng', note: '', createdAt: '2026-12-10T00:00:00.000Z' }
  ];
  for (const tx of seed) await push(tx);
  await page.waitForTimeout(2200);
  ok((await page.textContent('#hero-total')).trim() === '1.100.000 ₫', 'ACC-1 seed total 1.100.000 (nap 1.2tr - rut 100k)');
  const statTxt = (await page.textContent('#stat-cards')).replace(/\s+/g, ' ');
  ok(statTxt.includes('2 tờ'), 'ACC-2 bill count 2 (nap 3 - rut 1)');
  await push({ type: 'nap', denom: 50000, qty: 1, amount: 50000, date: '2026-12-12', source: 'Thưởng', note: '', createdAt: '2026-12-12T00:00:00.000Z' });
  await page.waitForTimeout(2200);
  ok((await page.textContent('#hero-total')).trim() === '1.150.000 ₫', 'ACC-3 after add 50k -> 1.150.000');
  const key = await page.evaluate((uid) => firebase.database().ref('users/' + uid + '/transactions').orderByChild('amount').equalTo(50000).limitToFirst(1).once('value').then((s) => Object.keys(s.val())[0]), TEST_UID);
  await page.evaluate((arg) => firebase.database().ref('users/' + arg.uid + '/transactions/' + arg.key).update({ denom: 70000, amount: 70000 }), { uid: TEST_UID, key });
  await page.waitForTimeout(2200);
  ok((await page.textContent('#hero-total')).trim() === '1.170.000 ₫', 'ACC-4 after edit 50k->70k -> 1.170.000');
  await page.evaluate((arg) => firebase.database().ref('users/' + arg.uid + '/transactions/' + arg.key).remove(), { uid: TEST_UID, key });
  await page.waitForTimeout(2200);
  ok((await page.textContent('#hero-total')).trim() === '1.100.000 ₫', 'ACC-5 after delete -> 1.100.000');
  const inv = await page.evaluate(async (uid) => {
    const snap = await firebase.database().ref('users/' + uid + '/transactions').once('value');
    let sum = 0, bills = 0;
    snap.forEach((c) => { const t = c.val(); sum += (t.type === 'nap' ? t.amount : -t.amount); bills += (t.type === 'nap' ? t.qty : -t.qty); });
    return { sum, bills, hero: document.getElementById('hero-total').textContent.trim() };
  }, TEST_UID);
  const expect = inv.sum.toLocaleString('vi-VN') + ' ₫';
  ok(inv.hero === expect, 'ACC-6 invariant hero(' + inv.hero + ') == sum(' + expect + ')');
  ok((await page.textContent('#stat-cards')).includes(inv.bills + ' tờ'), 'ACC-7 invariant bills ' + inv.bills);

  await page.click('#btn-settings');
  await page.waitForTimeout(400);
  const dl = await Promise.all([page.waitForEvent('download'), page.click('#btn-backup')]);
  await dl[0].saveAs(path.join(os.tmpdir(), 'hatiki-test-backup.json'));
  const backup = JSON.parse(fs.readFileSync(path.join(os.tmpdir(), 'hatiki-test-backup.json'), 'utf8'));
  ok(backup.app === 'tietkiem' && Object.keys(backup.transactions).length === 3, 'BK-1 backup valid, 3 tx');
  ok(backup.settings && typeof backup.settings === 'object', 'BK-2 backup has settings');

  await page.evaluate((uid) => firebase.database().ref('users/' + uid + '/transactions').remove(), TEST_UID);
  await page.waitForTimeout(2500);
  ok((await page.textContent('#hero-total')).trim() === '0 ₫', 'BK-3 wiped -> 0 ₫');
  await page.locator('#st-lock').scrollIntoViewIfNeeded();
  await page.setInputFiles('#restore-file', path.join(os.tmpdir(), 'hatiki-test-backup.json'));
  await page.waitForTimeout(600);
  await page.click('#confirm-yes');
  await page.waitForTimeout(2500);
  ok((await page.textContent('#hero-total')).trim() === '1.100.000 ₫', 'BK-4 restored -> 1.100.000');
  ok(errors.length === 0, 'ACC-8 zero page errors' + (errors.length ? ': ' + errors.join('|') : ''));
  console.log('RESULT: ' + (fail === 0 ? 'PASS' : 'FAIL') + ' (' + pass + '/' + (pass + fail) + ')');
  await browser.close();
})();
