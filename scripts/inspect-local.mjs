import { chromium } from '@playwright/test';
const browser=await chromium.launch({channel:'chrome',headless:true});
try {const page=await browser.newPage({viewport:{width:1440,height:1000}});page.on('pageerror',e=>console.log('ERROR',e.message));await page.goto('http://localhost:3000',{waitUntil:'networkidle'});await page.screenshot({path:'artifacts/portfolio/phase4-debug.png'});console.log(await page.title());console.log((await page.locator('body').innerText()).slice(0,6500));}finally{await browser.close();}
