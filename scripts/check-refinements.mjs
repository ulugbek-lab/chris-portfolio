import { chromium } from '@playwright/test';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const base = process.env.PORTFOLIO_PREVIEW_URL || 'http://localhost:3000';
await mkdir('artifacts/refinements', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const results = [];
try {
  for (const locale of ['en', 'ko']) for (const width of [1440, 1280, 768, 390]) {
    const context = await browser.newContext({ viewport: { width, height: 1100 } });
    const page = await context.newPage();
    page.setDefaultNavigationTimeout(120000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const m = JSON.parse(await readFile(`messages/${locale}.json`, 'utf8'));
    await page.goto(`${base}/${locale}`);
    const badge = page.locator('[data-hanging-badge]');
    await page.locator('[data-badge-mode="3d"]').waitFor({ timeout: 45000 });
    await page.waitForFunction(() => +document.querySelector('[data-hanging-badge]').dataset.badgeSpeed < .06);
    const strip = page.locator('[data-yuki-text]');
    const rect = await page.locator('.homepage-shell').boundingBox();
    assert(rect.width <= 1201);
    assert(Math.abs(rect.x - (width - rect.x - rect.width)) < 2, 'Yuki bar has balanced margins');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    const palette = await page.locator('body').evaluate(el => ({ background: getComputedStyle(el).backgroundColor, surface: getComputedStyle(el).getPropertyValue('--surface').trim() }));
    assert.equal(palette.background, 'rgb(23, 20, 33)');
    // Observe the actual physics orientation; the body is never teleported.
    await badge.getByRole('button', { name: m.badge.flip, exact: true }).evaluate(el => {
      window.__flip = { started: 0, duration: 0 };
      el.addEventListener('click', () => {
        window.__flip.started = performance.now();
        const check = () => {
          const yaw = +document.querySelector('[data-hanging-badge]').dataset.badgeYaw;
          if (Math.cos(yaw) < -.99) window.__flip.duration = performance.now() - window.__flip.started;
          else requestAnimationFrame(check);
        };
        requestAnimationFrame(check);
      }, { once: true });
    });
    await badge.getByRole('button', { name: m.badge.flip, exact: true }).click();
    await page.waitForFunction(() => window.__flip.duration > 0);
    const flipMs = await page.evaluate(() => Math.round(window.__flip.duration));
    console.log('FLIP', locale, width, flipMs);
    assert(flipMs < 900, `responsive flip (${flipMs}ms, includes 150ms diagnostic sampling)`);
    await page.waitForFunction(() => +document.querySelector('[data-hanging-badge]').dataset.badgeSpeed < .08);
    await badge.getByRole('button', { name: m.badge.flip, exact: true }).click();
    await page.waitForFunction(() => Math.cos(+document.querySelector('[data-hanging-badge]').dataset.badgeYaw) > .99 && +document.querySelector('[data-hanging-badge]').dataset.badgeSpeed < .08);
    const canvas = badge.locator('canvas');
    await canvas.scrollIntoViewIfNeeded();
    const cb = await canvas.boundingBox();
    const initial = await badge.evaluate(el => ({ x: +el.dataset.badgeX, y: +el.dataset.badgeY }));
    const zoom = Math.min(cb.height / 5.05, cb.width / 4.5);
    const x = cb.x + cb.width / 2 + initial.x * zoom;
    const y = cb.y + cb.height / 2 + (.15 - initial.y) * zoom;
    await page.mouse.move(x, y); await page.mouse.down();
    await page.mouse.move(x + 65, y - 20, { steps: 10 });
    await page.waitForFunction(() => document.querySelector('[data-hanging-badge]').dataset.badgeDragging === 'true' && Math.abs(+document.querySelector('[data-hanging-badge]').dataset.badgeX) > .08);
    const draggedX = await badge.getAttribute('data-badge-x');
    await page.mouse.up();
    await page.waitForFunction(() => +document.querySelector('[data-hanging-badge]').dataset.badgeSpeed < .08);
    await page.locator('#home').scrollIntoViewIfNeeded();
    await page.locator('#home').screenshot({ path: `artifacts/refinements/${locale}-${width}-hero.png` });
    await strip.getByRole('button', { name: m.hero.talk, exact: true }).click();
    await page.getByRole('heading', { name: m.askChris.title, exact: true }).waitFor();
    await page.screenshot({ path: `artifacts/refinements/${locale}-${width}-modal.png` });
    await page.keyboard.press('Escape');
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    assert.deepEqual(errors, []);
    results.push({ locale, width, yuki: rect, palette, flipMs, draggedX, noOverflow: true, modal: true, errors });
    console.log('PASS', locale, width);
    await context.close();
  }
  await writeFile('artifacts/refinements/results.json', JSON.stringify(results, null, 2));
} finally { await browser.close(); }
