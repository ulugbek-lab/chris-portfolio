import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const results = [];
for (const [slug, url] of [
  ['safetruck-ai','https://safe-truck-ai.vercel.app'],
  ['tripora','https://tripora-next.vercel.app'],
  ['claritylm','https://clarity-lm-rag.vercel.app'],
  ['espresso','https://espresso-yourself-frontend.vercel.app'],
  ['visualsort','https://visual-sort-ai-application.vercel.app'],
]) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 1 });
  const failures = [];
  page.on('requestfailed', r => failures.push({ url: r.url().split('?')[0], error: r.failure()?.errorText }));
  try {
    const response = await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 }).catch(async () => { await page.waitForLoadState('domcontentloaded'); return null; });
    await page.screenshot({ path: `artifacts/portfolio/${slug}-deployment.png` });
    const screenshot = await page.screenshot();
    await sharp(screenshot).resize(1440, 960, { fit: 'cover' }).webp({ quality: 85 }).toFile(`public/projects/${slug}.webp`);
    results.push({ slug, url: page.url(), status: response?.status(), title: await page.title(), text: (await page.locator('body').innerText()).slice(0,5000), failures });
  } catch (error) { results.push({ slug, url, error: String(error) }); }
  await page.close();
}
await writeFile('artifacts/portfolio/deployments.json', JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
await browser.close();
