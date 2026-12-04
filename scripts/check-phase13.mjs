import { chromium } from '@playwright/test';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
await mkdir('artifacts/phase13', { recursive: true });
const base = process.env.PORTFOLIO_PREVIEW_URL || 'http://localhost:3100';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const results = [];
try {
 for (const locale of ['en','ko']) for (const width of [1440,768,390]) {
  const m=JSON.parse(await readFile(`messages/${locale}.json`,'utf8'));
  const context=await browser.newContext({viewport:{width,height:width===1440?900:1024},reducedMotion:'reduce',acceptDownloads:true});
  await context.addInitScript(()=>{window.__microphones=0;window.__liveSockets=0;navigator.mediaDevices.getUserMedia=()=>{window.__microphones++;return Promise.reject(new Error('No microphone should be requested by a launcher'));};const WS=window.WebSocket;window.WebSocket=class extends WS{constructor(...args){super(...args);if(String(args[0]).includes('generativelanguage'))window.__liveSockets++;}};});
  const page=await context.newPage();const errors=[];page.on('pageerror',error=>errors.push(error.message));page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text());});
  await page.goto(`${base}/${locale}`);await page.locator('#home [data-profile-image]').waitFor();await page.waitForTimeout(300);
  const hero=page.locator('#home');const title=hero.locator('h1');
  assert.equal((await title.innerText()).replace(/\s+/g,' ').trim(),locale==='en'?'Building practical systems with AI.':'AI로 실용적인 시스템을 만듭니다.');
  assert.equal(await title.locator(':scope > span').count(),2);
  assert(await hero.getByText('ULUGBEK TOSHTEMIROV',{exact:false}).count()||await hero.getByText('Ulugbek Toshtemirov',{exact:true}).count());
  assert(await hero.locator('[data-profile-image]').evaluate(el=>el.complete&&el.naturalWidth>0));
  assert.equal(await page.locator('body').evaluate(el=>el.scrollWidth>innerWidth),false);
  const card=hero.locator('[data-hero-ai-card]');const rect=await card.boundingBox();assert(rect.x>=0&&rect.x+rect.width<=width);
  if(width===1440){assert(rect.y<400&&rect.y+rect.height<850);const copy=await title.boundingBox();assert(rect.x>copy.x+copy.width);}
  assert.equal(await card.locator('[aria-hidden=true] span').first().evaluate(el=>getComputedStyle(el).animationName),'none');
  await page.screenshot({path:`artifacts/phase13/${locale}-${width}.png`,fullPage:false});
  await hero.screenshot({path:`artifacts/phase13/${locale}-${width}-hero.png`});
  const buttons=hero.getByRole('button',{name:m.hero.talk,exact:true});assert.equal(await buttons.count(),2);
  const dialog=page.getByRole('dialog');
  for(let i=0;i<2;i++){await buttons.nth(i).click();await dialog.waitFor();assert.equal(await dialog.count(),1);assert.equal(await dialog.getAttribute('id'),'ask-chris-panel');await page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});assert(await buttons.nth(i).evaluate(el=>el===document.activeElement));}
  for(const topic of ['about','projects','experience']){await hero.getByRole('button',{name:m.hero.ai.topics[topic],exact:true}).click();await dialog.waitFor();await dialog.getByText(m.askChris.suggestions[topic],{exact:true}).waitFor();assert.equal(await dialog.count(),1);await page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});}
  const stats=await page.evaluate(()=>({microphones:window.__microphones,sockets:window.__liveSockets}));assert.deepEqual(stats,{microphones:0,sockets:0});
  const header=page.locator('header').first();if(width===390)await header.getByRole('button',{name:m.nav.open,exact:true}).click();
  const resume=header.locator('a[download]').filter({hasText:m.common.resume}).filter({visible:true}).first();
  const path=await resume.getAttribute('href');const downloadEvent=page.waitForEvent('download');await resume.click();const download=await downloadEvent;
  assert.equal(await download.failure(),null);const hash=b=>createHash('sha256').update(b).digest('hex');assert.equal(hash(await readFile(await download.path())),hash(await readFile(`public${path}`)));
  if(width===390)await page.keyboard.press('Escape');
  for(const label of [m.common.downloadResume,m.common.downloadPortfolio])assert(await page.locator('#contact').getByRole('link',{name:label,exact:true}).count());
  await page.locator('#projects').scrollIntoViewIfNeeded();
  await page.getByRole('button',{name:m.askChris.label,exact:true}).waitFor();
  const headerRect=await header.boundingBox();assert(headerRect.y>=0&&headerRect.y<30);
  const other=locale==='en'?'ko':'en';await header.getByRole('group',{name:m.nav.language}).getByRole('link',{name:other==='ko'?m.nav.switchKo:m.nav.switchEn,exact:true}).click();await page.waitForURL(`**/${other}`);assert.equal(await page.locator('#home:visible [data-hero-ai-card]').count(),1);
  assert.deepEqual(errors,[]);results.push({locale,width,headline:true,portrait:true,sharedAssistant:true,functionalSuggestions:true,noMicrophoneOrConnections:true,download:true,languageSwitch:true,reducedMotion:true,noOverflow:true,errors});
  await context.close();
 }
 await writeFile('artifacts/phase13/results.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
}finally{await browser.close();}
