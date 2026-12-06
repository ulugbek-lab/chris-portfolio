import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
const base = process.env.PORTFOLIO_PREVIEW_URL || 'http://localhost:3100';
const results = [];
try {
  for (const locale of ['en', 'ko']) for (const width of [1440, 390]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    await context.addInitScript(() => {
      window.__micTracks = []; window.__micRequests = 0;
      const get = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
      navigator.mediaDevices.getUserMedia = async (...args) => { window.__micRequests++; const stream = await get(...args); window.__micTracks.push(...stream.getTracks()); return stream; };
    });
    const page = await context.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(`${base}/${locale}`); await page.locator('#home').getByRole('button', { name: locale === 'en' ? 'Talk to Ask Chris AI' : '크리스 AI와 대화하기', exact: true }).first().click();
    const dialog = page.getByRole('dialog'); await dialog.waitFor();
    assert.equal(await page.evaluate(() => window.__micRequests), 0, 'opening must not request microphone');
    assert.equal(await page.locator('body').evaluate(el => el.scrollWidth > innerWidth), false);
    assert.equal(await dialog.locator('[aria-hidden=true] span').first().evaluate(el => getComputedStyle(el).animationName), 'none');
    await page.screenshot({ path: `artifacts/ask-chris/${locale}-${width}.png` });
    for (const code of ['UNAVAILABLE', 'QUOTA_EXHAUSTED', 'CREDENTIALS']) {
      await page.route('**/api/ask-chris/token', route => route.fulfill({ status: code === 'QUOTA_EXHAUSTED' ? 429 : 503, contentType: 'application/json', body: JSON.stringify({ code }) }));
      await dialog.getByRole('button', { name: locale === 'en' ? 'Start Conversation' : '대화 시작하기', exact: true }).click();
      await dialog.getByRole('alert').waitFor();
      assert(await page.evaluate(() => window.__micTracks.length > 0 && window.__micTracks.every(t => t.readyState === 'ended')));
      await page.unroute('**/api/ask-chris/token');
    }
    await page.keyboard.press('Escape'); await dialog.waitFor({ state: 'hidden' });
    assert.equal(await page.locator('#home').getByRole('button', { name: locale === 'en' ? 'Talk to Ask Chris AI' : '크리스 AI와 대화하기', exact: true }).first().getAttribute('aria-expanded'), 'false');
    for (const id of ['about','services','projects','experience','contact']) assert.equal(await page.locator(`#${id}`).count(), 1);
    assert.deepEqual(errors, []); results.push({ locale, width, openClose: true, noAutomaticMicrophone: true, failureCleanup: true, reducedMotion: true, navigationPresent: true, errors });
    await context.close();
  }
  const context = await browser.newContext();
  await context.addInitScript(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('denied', 'NotAllowedError')); });
  const page = await context.newPage(); await page.goto(`${base}/en`); await page.locator('#home').getByRole('button', { name: 'Talk to Ask Chris AI', exact: true }).first().click();
  await page.getByRole('button', { name: 'Start Conversation', exact: true }).click();
  await page.getByRole('alert').filter({ hasText: 'Microphone access was denied' }).waitFor();
  results.push({ deniedPermission: true });
  await writeFile('artifacts/ask-chris/ui-results.json', JSON.stringify(results, null, 2)); console.log(JSON.stringify(results, null, 2));
} finally { await browser.close(); }
