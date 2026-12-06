import { chromium } from '@playwright/test';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
await mkdir('artifacts/phase14', {recursive:true});
const base=process.env.PORTFOLIO_PREVIEW_URL||'http://localhost:3100';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
const results=[];
try{
 for(const locale of ['en','ko'])for(const width of [1440,768,390]){
  const m=JSON.parse(await readFile(`messages/${locale}.json`,'utf8'));
  const context=await browser.newContext({viewport:{width,height:width===390?844:900},reducedMotion:'reduce',acceptDownloads:true});
  await context.addInitScript(()=>{window.__mic=0;window.__sockets=0;window.__tracks=[];const original=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getUserMedia=async(...args)=>{window.__mic++;const stream=await original(...args);window.__tracks.push(...stream.getTracks());return stream;};const WS=window.WebSocket;window.WebSocket=class extends WS{constructor(...args){super(...args);if(String(args[0]).includes('generativelanguage'))window.__sockets++;}};});
  const page=await context.newPage();const errors=[];let expectedServiceError=false;page.on('pageerror',e=>errors.push(e.message));page.on('console',msg=>{if(msg.type()==='error'&&!(expectedServiceError&&msg.text()==='Failed to load resource: the server responded with a status of 503 (Service Unavailable)'))errors.push(msg.text());});
  await page.goto(`${base}/${locale}`);
  assert.equal(await page.locator('[data-assistant-surface]').count(),0,'modal contents stay unmounted until explicitly opened');
  const launchers=page.locator('#home').getByRole('button',{name:m.hero.talk,exact:true});
  await launchers.first().click();const dialog=page.getByRole('dialog');await dialog.waitFor();
  assert.equal(await page.locator('dialog:modal').count(),1);assert.equal(await dialog.count(),1);
  const surface=dialog.locator('[data-assistant-surface]');const bounds=await surface.boundingBox();
  assert(Math.abs(bounds.x+bounds.width/2-width/2)<2);assert(Math.abs(bounds.y+bounds.height/2-(width===390?844:900)/2)<2);
  assert(bounds.x>=15&&bounds.y>=15&&bounds.x+bounds.width<=width-15&&bounds.y+bounds.height<=(width===390?844:900)-15);
  assert.equal(await surface.evaluate(el=>el.scrollWidth>el.clientWidth),false);
  assert.equal(await dialog.getByRole('navigation').getByRole('link').count(),3);
  assert(await dialog.getByRole('button',{name:m.askChris.start,exact:true}).isVisible());
  assert.equal(await dialog.locator('[aria-hidden=true] span').first().evaluate(el=>getComputedStyle(el).animationName),'none');
  assert.equal(await page.evaluate(()=>document.body.style.overflow),'hidden');
  const close=dialog.getByRole('button',{name:m.askChris.close,exact:true});await close.focus();await page.keyboard.press('Shift+Tab');assert(await dialog.evaluate(el=>el.contains(document.activeElement)));
  for(let i=0;i<12;i++){await page.keyboard.press('Tab');assert(await dialog.evaluate(el=>el.contains(document.activeElement)));}
  await close.focus();await page.screenshot({path:`artifacts/phase14/${locale}-${width}.png`});
  assert.deepEqual(await page.evaluate(()=>({mic:window.__mic,sockets:window.__sockets})),{mic:0,sockets:0});
  await page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});assert(await launchers.first().evaluate(el=>el===document.activeElement));assert.equal(await page.evaluate(()=>document.body.style.overflow),'');
  await launchers.nth(1).click();await dialog.waitFor();await page.mouse.click(5,5);await dialog.waitFor({state:'hidden'});assert(await launchers.nth(1).evaluate(el=>el===document.activeElement));
  for(const topic of ['about','projects','experience']){await page.getByRole('button',{name:m.hero.ai.topics[topic],exact:true}).click();await dialog.waitFor();await dialog.getByText(m.askChris.suggestions[topic],{exact:true}).waitFor();await dialog.getByRole('button',{name:m.askChris.close,exact:true}).click();await dialog.waitFor({state:'hidden'});}
  await launchers.first().click();await dialog.getByRole('link',{name:m.askChris.quickProjects,exact:true}).click();await dialog.waitFor({state:'hidden'});assert.equal(new URL(page.url()).hash,'#projects');
  const floating=page.getByRole('button',{name:m.askChris.label,exact:true});await floating.waitFor();await floating.click();await dialog.waitFor();await page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});assert(await floating.evaluate(el=>el===document.activeElement));
  await floating.click();const downloadEvent=page.waitForEvent('download');await dialog.getByRole('link',{name:m.common.resume,exact:true}).click();const download=await downloadEvent;assert.equal(await download.failure(),null);const hash=b=>createHash('sha256').update(b).digest('hex');assert.equal(hash(await readFile(await download.path())),hash(await readFile('public/documents/resume-ko.pdf')));await dialog.waitFor({state:'hidden'});
  await floating.click();await dialog.getByRole('link',{name:m.askChris.quickContact,exact:true}).click();await dialog.waitFor({state:'hidden'});assert.equal(new URL(page.url()).hash,'#contact');
  await floating.click();expectedServiceError=true;await page.route('**/api/ask-chris/token',route=>route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({code:'UNAVAILABLE'})}));
  await dialog.getByRole('button',{name:m.askChris.start,exact:true}).click();await dialog.getByRole('alert').waitFor();assert.equal(await page.evaluate(()=>window.__mic),1);assert(await page.evaluate(()=>window.__tracks.length>0&&window.__tracks.every(t=>t.readyState==='ended')));
  await page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});assert.deepEqual(errors,[]);
  results.push({locale,width,centered:true,nativeModal:true,focusTrapAndRestore:true,allLaunchers:true,quickLinksAndDownload:true,backdropEscapeClose:true,explicitStart:true,noAutomaticMicrophone:true,mockedFailureCleanup:true,reducedMotion:true,noOverflow:true,errors});await context.close();
 }
 await writeFile('artifacts/phase14/results.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
}finally{await browser.close();}
