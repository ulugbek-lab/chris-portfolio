import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  const response = await page.goto('https://ali-pro.vercel.app/', { waitUntil: 'networkidle', timeout: 45000 });
  await page.screenshot({ path: 'artifacts/portfolio/reference-desktop.png', fullPage: true });
  const info = await page.evaluate(() => ({ title: document.title, text: document.body.innerText, headings: [...document.querySelectorAll('h1,h2,h3')].map(e => e.textContent), animations: document.getAnimations().map(a => ({ name: a.animationName, duration: a.effect?.getTiming().duration, state: a.playState })), sections: [...document.querySelectorAll('section')].map(s => ({ id: s.id, text: s.innerText.slice(0,400) })) }));
  await writeFile('artifacts/portfolio/reference-inspection.json', JSON.stringify({ status: response.status(), ...info }, null, 2));
  console.log(JSON.stringify(info, null, 2));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('https://ali-pro.vercel.app/', { waitUntil: 'networkidle' });
  await page.screenshot({ path: 'artifacts/portfolio/reference-mobile.png', fullPage: true });
  console.log('Mobile controls:', await page.locator('button').allTextContents());
} finally { await browser.close(); }
