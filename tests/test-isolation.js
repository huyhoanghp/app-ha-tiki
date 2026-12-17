const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({
    headless: false, channel: 'chrome',
    ignoreDefaultArgs: ['--enable-automation'],
    args: ['--disable-blink-features=AutomationControlled', '--lang=en-US']
  });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const ADMIN_UID = '1GfUtk0SKaZS2YBaAzxGDE4S2Bs2';
  const ACC2_UID = 'ftySElOsQ7SXT0DalBZNkSbpEK42';
  let pass = 0, fail = 0;
  const ok = (c, n) => { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n); } };
  await page.goto(process.env.BASE_URL + '/index.html?nc=' + Date.now(), { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  // login as acc2 (non-admin)
  await page.fill('#login-email', 'anhnhh150612@gmail.com');
  await page.fill('#login-pass', process.env.TEST_PASS2);
  await page.click('#login-btn');
  await page.waitForTimeout(4500);
  const r1 = await page.evaluate(async (uid) => {
    try {
      const snap = await firebase.database().ref('users/' + uid + '/transactions').limitToFirst(1).once('value');
      return 'READ_OK:' + JSON.stringify(snap.val()).slice(0, 50);
    } catch (e) { return 'DENIED:' + (e.code || e.message).slice(0, 60); }
  }, ADMIN_UID);
  console.log('acc2 -> admin data: ' + r1);
  ok(r1.startsWith('DENIED'), 'ISOL-1 non-admin denied other user data');
  const r2 = await page.evaluate(async (uid) => {
    try {
      const snap = await firebase.database().ref('approvals/' + uid).limitToFirst(1).once('value');
      return 'READ_OK';
    } catch (e) { return 'DENIED:' + (e.code || e.message).slice(0, 60); }
  }, 'randomuid123');
  console.log('acc2 -> other approvals: ' + r2);
  ok(r2.startsWith('DENIED'), 'ISOL-2 non-admin denied other approvals');
  const r3 = await page.evaluate(async () => {
    try {
      const snap = await firebase.database().ref('users').limitToFirst(1).once('value');
      return 'READ_OK';
    } catch (e) { return 'DENIED:' + (e.code || e.message).slice(0, 60); }
  });
  console.log('acc2 -> root users: ' + r3);
  ok(r3.startsWith('DENIED'), 'ISOL-3 non-admin denied root users list');
  // login as admin, read own ok + write approval (admin right)
  await page.click('#btn-logout');
  await page.waitForTimeout(1200);
  await page.fill('#login-email', 'huyhoanghp@gmail.com');
  await page.fill('#login-pass', process.env.TEST_PASS);
  await page.click('#login-btn');
  await page.waitForTimeout(4500);
  const r4 = await page.evaluate(async (uid) => {
    try {
      await firebase.database().ref('users/' + uid + '/transactions').limitToFirst(1).once('value');
      return 'READ_OK';
    } catch (e) { return 'DENIED:' + (e.code || e.message).slice(0, 60); }
  }, ACC2_UID);
  console.log('admin -> acc2 data: ' + r4);
  ok(r4.startsWith('READ_OK'), 'ISOL-4 admin can read all users');
  console.log('RESULT: ' + (fail === 0 ? 'PASS' : 'FAIL') + ' (' + pass + '/' + (pass + fail) + ')');
  await browser.close();
})();
