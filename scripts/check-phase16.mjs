import { chromium } from '@playwright/test';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
await mkdir('artifacts/phase16',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const results=[];
try {
for(const locale of ['en','ko']) for(const width of [1440,768,390]) {
 const m=JSON.parse(await readFile(`messages/${locale}.json`,'utf8'));
 const context=await browser.newContext({viewport:{width,height:width===390?844:900},reducedMotion:'reduce',acceptDownloads:true});
 await context.addInitScript(()=>{window.__mic=0;window.__tokens=0;navigator.mediaDevices.getUserMedia=async()=>{window.__mic++;throw Error('Unexpected microphone access');};});
 const page=await context.newPage();const errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('request',r=>{if(r.url().includes('/api/ask-chris/token'))page.evaluate(()=>window.__tokens++);});
 await page.goto(`http://127.0.0.1:3100/${locale}`);await page.locator('[data-profile-image]').first().evaluate(img=>img.decode());
 const hero=page.locator('#home'), strip=hero.locator('[data-hero-ai-strip]'), portrait=hero.locator('[data-hero-portrait]');
 assert.equal(await hero.locator('[data-hero-ai-card]').count(),0);
 const box=await portrait.boundingBox(), sb=await strip.boundingBox();assert(sb.y>=box.y+box.height);
 if(width===1440){const heading=await hero.locator('h1').boundingBox();assert(box.x>heading.x+heading.width);assert(sb.width>box.width*2);}
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 await page.screenshot({path:`artifacts/phase16/${locale}-${width}.png`,fullPage:true});
 await hero.screenshot({path:`artifacts/phase16/${locale}-${width}-hero.png`});
 for(const topic of [null,'about','projects','experience']){
  await (topic?strip.getByRole('button',{name:m.hero.ai.topics[topic],exact:true}):strip.getByRole('button',{name:m.hero.talk,exact:true})).click();
  const dialog=page.getByRole('dialog');await dialog.waitFor();assert.equal(await page.locator('dialog:modal').count(),1);
  const surface=await dialog.locator('[data-assistant-surface]').boundingBox();assert(Math.abs(surface.x+surface.width/2-width/2)<2);
  if(topic)await dialog.getByText(m.askChris.suggestions[topic],{exact:true}).waitFor();
  await page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});
 }
 assert.deepEqual(await page.evaluate(()=>[window.__mic,window.__tokens]),[0,0]);
 assert.equal(await hero.getByRole('link',{name:'GitHub',exact:true}).getAttribute('href'),'https://github.com/ulugbek-lab');
 await hero.getByRole('link',{name:m.common.viewProjects,exact:true}).click();assert.equal(new URL(page.url()).hash,'#projects');
 if(width===390)await page.locator('header').getByRole('button',{name:m.nav.open,exact:true}).click();
 const resume=page.locator('header').getByRole('link',{name:m.common.resume,exact:true}).filter({visible:true}).first();assert(await resume.isVisible());
 const rb=await resume.boundingBox();assert(rb.y>=0&&rb.y<900);
 const event=page.waitForEvent('download');await resume.click();const download=await event;assert.equal(await download.failure(),null);
 const switcher=page.locator('header').getByRole('link',{name:locale==='en'?m.nav.switchKo:m.nav.switchEn,exact:true});await switcher.click();await page.waitForURL(`**/${locale==='en'?'ko':'en'}**`);
 assert.deepEqual(errors,[]);results.push({locale,width,noOverflow:true,sharedModalAndTopics:true,noAutomaticMicrophone:true,projectsAndGithub:true,stickyResumeDownload:true,languageSwitch:true,errors});await context.close();
}
await writeFile('artifacts/phase16/results.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
}finally{await browser.close();}
