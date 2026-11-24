import {chromium} from '@playwright/test';
import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',headless:true});const results=[];
const dictionaries={en:JSON.parse(await readFile('messages/en.json','utf8')),ko:JSON.parse(await readFile('messages/ko.json','utf8'))};
const base=process.env.PORTFOLIO_PREVIEW_URL??'http://localhost:3100';
async function portraits(page){
 const images=page.locator('[data-profile-image]:visible');assert.equal(await images.count(),2);
 await images.evaluateAll(imgs=>Promise.all(imgs.map(img=>{img.loading='eager';return img.decode();})));
 const info=await images.evaluateAll(imgs=>imgs.map(img=>{let visible=true;for(let el=img;el;el=el.parentElement){const s=getComputedStyle(el);if(Number(s.opacity)<.85||s.visibility==='hidden'||s.display==='none')visible=false;}const frame=img.parentElement.getBoundingClientRect();return {src:img.currentSrc,width:img.naturalWidth,height:img.naturalHeight,visible,frameWidth:frame.width,frameHeight:frame.height};}));
 for(const img of info){assert(img.src.endsWith('/profile/chris-photo.webp'));assert.equal(img.width,1400);assert.equal(img.height,1681);assert(img.visible&&img.frameWidth>100&&img.frameHeight>100);}
 return info;
}
try{
 for(const reducedMotion of ['reduce','no-preference'])for(const locale of ['en','ko'])for(const width of [1440,768,390]){
  console.log(`Checking ${locale} ${width} ${reducedMotion}`);const m=dictionaries[locale];const other=locale==='en'?'ko':'en';
  const context=await browser.newContext({viewport:{width,height:1000},reducedMotion});const page=await context.newPage();page.setDefaultTimeout(20000);page.setDefaultNavigationTimeout(60000);const errors=[],badResponses=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text());});page.on('response',r=>{if(r.status()>=400)badResponses.push({url:r.url(),status:r.status()});});
  await page.goto(`${base}/${locale}`,{waitUntil:'load'});await page.waitForTimeout(1000);
  await page.locator('#about').evaluate(el=>el.scrollIntoView({behavior:'instant'}));await page.waitForTimeout(900);const first=await portraits(page);
  const raw=await page.request.get(`${base}/profile/chris-photo.webp`);assert.equal(raw.status(),200);assert.equal((await raw.body()).length,306902);
  assert((await page.locator('#home').innerText()).includes('ULUGBEK TOSHTEMIROV'));assert((await page.locator('#home').innerText()).includes('Chris'));assert((await page.locator('#about').innerText()).includes('Ulugbek Toshtemirov (Chris)'));assert((await page.locator('footer').innerText()).includes('Ulugbek Toshtemirov'));
  const text=await page.locator('body').innerText();assert(!text.includes('Bekiev Ulugbek'));assert((await page.title()).includes('Ulugbek Toshtemirov'));
  for(const selector of ['meta[name="description"]','meta[property="og:title"]','meta[property="og:description"]'])assert((await page.locator(selector).getAttribute('content')).includes('Ulugbek Toshtemirov'));
  const backgrounds=await page.evaluate(()=>({body:getComputedStyle(document.body).backgroundColor,services:getComputedStyle(document.getElementById('services')).backgroundColor,about:getComputedStyle(document.getElementById('about')).backgroundColor,projects:getComputedStyle(document.getElementById('projects')).backgroundColor}));assert.equal(backgrounds.services,backgrounds.body);
  for(const label of [m.common.downloadResume,m.common.downloadPortfolio]){const home=page.locator('#home').getByRole('button',{name:new RegExp(label)});const contact=page.locator('#contact').getByRole('button',{name:new RegExp(label)});assert(await home.isDisabled());assert(await contact.isDisabled());assert.equal((await contact.innerText()).trim(),label);}
  const controls=await page.locator('#contact [class*="contactDocuments"] > *').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().toJSON()));assert.equal(controls.length,2);if(width===390)assert(controls[1].y>=controls[0].bottom-1);
  assert.equal(await page.locator('#contact a[href="tel:+821082906032"]').count(),1);assert.equal(await page.locator('#contact a[href="mailto:bekievbek02@gmail.com"]').count(),2);assert.equal(await page.locator('#contact a[href="https://github.com/ulugbek-lab"]').count(),1);assert((await page.locator('#contact').innerText()).includes('ulugbek_4245'));assert((await page.locator('#contact').innerText()).includes(m.contact.location));
  for(const section of await page.locator('main section[id]').all())await section.evaluate(el=>el.scrollIntoView({behavior:'instant'}));await page.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(img=>{img.loading='eager';return img.decode();})));await page.waitForTimeout(1300);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);assert.equal(await page.locator('#projects article').count(),5);assert.deepEqual(await page.locator('[data-statistic] > span').allTextContents(),['3+','12+','30+','4']);
  if(reducedMotion==='reduce'){for(const id of ['home','about','services','contact'])await page.locator(`#${id}`).screenshot({path:`artifacts/portfolio/phase9-${locale}-${id}-${width}.png`,style:'header,.skip-link{visibility:hidden!important}'});}
  await page.reload({waitUntil:'load'});await page.waitForTimeout(1000);const refreshed=await portraits(page);
  await page.getByRole('group',{name:m.nav.language}).getByRole('link',{name:other==='ko'?m.nav.switchKo:m.nav.switchEn,exact:true}).click();await page.waitForURL(`**/${other}`);await page.waitForTimeout(1000);assert.equal(await page.locator('html').getAttribute('lang'),other);const switched=await portraits(page);
  assert.deepEqual(errors,[]);assert.deepEqual(badResponses,[]);results.push({locale,width,reducedMotion,rawStatus:raw.status(),first,refreshed,switched,backgrounds,errors,badResponses});await writeFile('artifacts/portfolio/phase9-results.json',JSON.stringify(results,null,2));await context.close();
 }
 console.log(`Passed ${results.length} locale / viewport / motion checks.`);
}finally{await browser.close();}
