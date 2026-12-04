// Local HTTP check: serve the exported folder, open it in Chromium, block every non-local request,
// press PLAY (Enter, then a tap on the PLAY button) and record what happened.
const { chromium } = require('playwright');
const fs = require('fs');
const [url, outJson, shot] = process.argv.slice(2);
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  const external = [], local = [], errors = [];
  await page.route('**/*', (r) => {
    const u = r.request().url();
    if (u.startsWith('http://127.0.0.1') || u.startsWith('data:') || u.startsWith('blob:')) { local.push(u); return r.continue(); }
    external.push(u); return r.abort();
  });
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const t0 = Date.now();
  const resp = await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: shot.replace('.png', '-title.png') });
  await page.keyboard.press('Enter');
  await page.waitForTimeout(3000);
  await page.mouse.click(195, 520);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: shot });
  const result = {
    url, status: resp.status(), loadMs: Date.now() - t0, localRequests: local.length,
    externalRequestsBlocked: external, pageErrors: errors,
    canvasPresent: await page.$('canvas') !== null,
    pass: resp.status() === 200 && external.length === 0 && errors.length === 0,
    browser: 'headless Chromium (Playwright), phone viewport 390x844, touch on',
  };
  fs.writeFileSync(outJson, JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result));
  await browser.close();
})();
