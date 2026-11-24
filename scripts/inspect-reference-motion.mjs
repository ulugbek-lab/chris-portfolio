import { chromium } from '@playwright/test';
const browser=await chromium.launch({channel:'chrome',headless:true});
try {
const page=await browser.newPage({viewport:{width:1440,height:1000}});
await page.goto('https://ali-pro.vercel.app/',{waitUntil:'networkidle'});
console.log('Controls',await page.locator('button').evaluateAll(es=>es.map(e=>({text:e.innerText.slice(0,70),label:e.getAttribute('aria-label'),expanded:e.getAttribute('aria-expanded')}))));
await page.locator('#work').scrollIntoViewIfNeeded();
await page.waitForTimeout(800);
await page.screenshot({path:'artifacts/portfolio/reference-projects.png'});
await page.locator('#experience').scrollIntoViewIfNeeded();
console.log('Timeline controls',await page.locator('#experience button').evaluateAll(es=>es.map(e=>({text:e.innerText.slice(0,70),expanded:e.getAttribute('aria-expanded')}))));
const items=page.locator('#experience button'); if(await items.count()>1){await items.nth(1).click();console.log('Timeline after click',await items.nth(1).getAttribute('aria-expanded'));}
await page.locator('#testimonials').scrollIntoViewIfNeeded();
console.log('Carousel controls',await page.locator('#testimonials button').evaluateAll(es=>es.map(e=>({text:e.innerText,label:e.getAttribute('aria-label')}))));
await page.setViewportSize({width:390,height:844});await page.goto('https://ali-pro.vercel.app/',{waitUntil:'networkidle'});
console.log('Mobile nav',await page.locator('header button,nav button').evaluateAll(es=>es.map(e=>({text:e.innerText,label:e.getAttribute('aria-label'),expanded:e.getAttribute('aria-expanded')}))));
}finally{await browser.close();}
