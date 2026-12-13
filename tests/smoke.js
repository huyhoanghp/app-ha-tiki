const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({
    headless: false, channel: 'chrome',
    ignoreDefaultArgs: ['--enable-automation'],
    args: ['--disable-blink-features=AutomationControlled', '--lang=en-US']
  });
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  const errors = [];
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text().slice(0, 120)); });
  page.on('pageerror', (err) => errors.push(err.message.slice(0, 120)));

  await page.goto(process.env.BASE_URL + '/index.html', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  await page.fill('#login-email', 'huyhoanghp@gmail.com');
  await page.fill('#login-pass', 'hoangnh5');
  await page.click('#login-btn');
  await page.waitForTimeout(4500);
  console.log('app visible: ' + (await page.locator('#app').isVisible()));
  console.log('hero: ' + (await page.textContent('#hero-total')).trim());
  console.log('banner hidden: ' + (await page.locator('#update-banner').isHidden()));
  console.log('errors: ' + (errors.length ? errors.join(' || ') : 'NONE'));
  await browser.close();
})();
