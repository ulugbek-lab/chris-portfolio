import { chromium } from '@playwright/test';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const base = process.env.PORTFOLIO_PREVIEW_URL || 'http://localhost:3100';
await mkdir('artifacts/redesign', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const results = [];
try {
  for (const locale of ['en', 'ko']) for (const width of [1440, 768, 390]) {
    const context = await browser.newContext({ viewport: { width, height: 1000 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.setDefaultNavigationTimeout(120000);
    const errors = [], analytics = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('request', r => { if (/posthog/i.test(r.url())) analytics.push(r.url()); });
    const m = JSON.parse(await readFile(`messages/${locale}.json`, 'utf8'));
    await page.goto(`${base}/${locale}`);
    await page.locator('[data-static-badge]').waitFor();
    for (const id of ['home','about','services','projects','experience','contact']) {
      await page.locator(`#${id}`).scrollIntoViewIfNeeded();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${locale} ${width} ${id} overflow`);
    }
    assert.equal(await page.locator('[data-project]').count(), 5);
    const projects = await page.locator('[data-project]').evaluateAll(cards => cards.map(c => ({ title: c.querySelector('h3').textContent, links: [...c.querySelectorAll('a')].map(a => a.href) })));
    for (const p of projects) assert(p.links.some(l => l.startsWith('https://github.com/')));
    await page.locator('[data-project-image]').evaluateAll(async imgs => { for (const img of imgs) { img.loading = 'eager'; await img.decode(); } });
    await page.locator('#projects').screenshot({ path: `artifacts/redesign/${locale}-${width}-projects.png` });
    for (const path of ['/documents/resume-ko.pdf','/documents/portfolio.pdf']) {
      const response = await context.request.get(`${base}${path}`);
      assert.equal(response.status(), 200);
      assert(response.headers()['content-type'].includes('pdf'));
    }
    const broken = await page.locator('img').evaluateAll(imgs => imgs.filter(i => i.complete && !i.naturalWidth).map(i => i.getAttribute('src')));
    assert.deepEqual(broken, []);
    await page.locator('#home').scrollIntoViewIfNeeded();
    await page.screenshot({ path: `artifacts/redesign/${locale}-${width}-home.png` });
    const trigger = page.locator('[data-yuki-text]').getByRole('button', { name: m.hero.talk, exact: true });
    await trigger.click();
    await page.getByRole('heading', { name: m.askChris.title, exact: true }).waitFor();
    assert.equal(await page.getByRole('button', { name: m.askChris.start, exact: true }).count(), 1);
    await page.screenshot({ path: `artifacts/redesign/${locale}-${width}-yuki.png` });
    await page.keyboard.press('Escape');
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
    assert(await trigger.evaluate(el => document.activeElement === el));
    if (width < 1024) {
      await page.getByRole('button', { name: m.nav.open, exact: true }).click();
      const menu = page.locator('#mobile-navigation');
      assert.equal(await page.locator('header').getByRole('link', { name: m.common.resume, exact: true }).count(), 1);
      await menu.getByRole('link', { name: m.nav.projects, exact: false }).click();
      await menu.waitFor({ state: 'hidden' });
      assert.equal(new URL(page.url()).hash, '#projects');
      await page.getByRole('button', { name: m.nav.open, exact: true }).click();
      await page.keyboard.press('Escape');
      assert(await page.getByRole('button', { name: m.nav.open, exact: true }).evaluate(el => document.activeElement === el));
    }
    assert.deepEqual(errors, []); assert.deepEqual(analytics, []);
    results.push({ locale, width, projects, noOverflow: true, images: true, downloads: true, modal: true, errors, analytics });
    console.log('PASS', locale, width);
    await context.close();
  }
  await writeFile('artifacts/redesign/results.json', JSON.stringify(results, null, 2));
} finally { await browser.close(); }
