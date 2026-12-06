import { chromium } from '@playwright/test';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const base=process.env.PORTFOLIO_PREVIEW_URL||'http://localhost:3000';
await mkdir('artifacts/phase17',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const results=[];
const pose=async badge=>badge.evaluate(el=>({x:+el.dataset.badgeX,y:+el.dataset.badgeY,yaw:+el.dataset.badgeYaw,speed:+el.dataset.badgeSpeed,dragging:el.dataset.badgeDragging==='true'}));
const settle=async badge=>{await badge.page().waitForFunction(()=>{
 const el=document.querySelector('[data-hanging-badge]');
 const quiet=el?.dataset.badgeMode==='3d'&&+el.dataset.badgeSpeed<.06&&Math.abs(+el.dataset.badgeX)<.05&&Math.abs(+el.dataset.badgeY+.3)<.05;
 if(!quiet){window.__badgeQuietSince=0;return false;}
 window.__badgeQuietSince ||= performance.now();return performance.now()-window.__badgeQuietSince>500;
},{},{timeout:22000});};
async function checkLayout(page,width){
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 const badge=await page.locator('[data-hanging-badge]').boundingBox(),strip=await page.locator('[data-hero-ai-strip]').boundingBox();assert(strip.y>=badge.y+badge.height);
 if(width===1440){const heading=await page.locator('#hero-title').boundingBox();assert(badge.x>heading.x+heading.width);}
}
try {
for(const locale of ['en','ko']) for(const width of [1440,768,390]){
 const m=JSON.parse(await readFile(`messages/${locale}.json`,'utf8'));
 const context=await browser.newContext({viewport:{width,height:1000},hasTouch:width===390,reducedMotion:'no-preference'});
 await context.addInitScript(()=>{window.__mic=0;window.__tokens=0;window.__shifts=0;navigator.mediaDevices.getUserMedia=async()=>{window.__mic++;throw Error('Unexpected mic access');};new PerformanceObserver(list=>{for(const entry of list.getEntries())if(!entry.hadRecentInput)window.__shifts+=entry.value;}).observe({type:'layout-shift',buffered:true});});
 const page=await context.newPage(),errors=[],warnings=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(m.type()==='warning')warnings.push(m.text());});page.on('request',r=>{if(r.url().includes('/api/ask-chris/token'))page.evaluate(()=>window.__tokens++);});
 await page.goto(`${base}/${locale}`);
 const badge=page.locator('[data-hanging-badge]');await page.locator('[data-badge-mode="3d"]').waitFor({timeout:45000});await settle(badge);
 await checkLayout(page,width);
 await page.locator('#home').screenshot({path:`artifacts/phase17/${locale}-${width}-front.png`});
 let initial=await pose(badge);
 const canvas=badge.locator('canvas'),cb=await canvas.boundingBox();
 const zoom=Math.min(cb.height/5.05,cb.width/4.5);
 const x=cb.x+cb.width/2+initial.x*zoom,y=cb.y+cb.height/2+(.15-initial.y)*zoom;
 if(width===1440){
  await page.mouse.move(x,y+1.1*zoom);await page.mouse.down();await page.waitForTimeout(350);
  const edgeHeld=await pose(badge);assert(edgeHeld.dragging);assert(Math.abs(edgeHeld.x-initial.x)<.08&&Math.abs(edgeHeld.y-initial.y)<.08,'grabbing the lower edge does not jump the card');
  await page.mouse.up();await settle(badge);initial=await pose(badge);
 }
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+cb.width*.35,y-40,{steps:24});await page.waitForTimeout(500);
 const dragged=await pose(badge);assert(dragged.dragging,'canvas drag engages');assert(Math.abs(dragged.x-initial.x)>.08||Math.abs(dragged.y-initial.y)>.08,'card actually moves under force');assert(Math.abs(dragged.yaw)>.25,'drag turns the card');
 await page.screenshot({path:`artifacts/phase17/${locale}-${width}-drag.png`});
 await page.mouse.up();const released=await pose(badge);await settle(badge);const settled=await pose(badge);
 assert(!settled.dragging);assert(Math.abs(settled.x)<.12);assert(Math.abs(settled.y+.3)<.12);assert(settled.speed<.08);
 assert.equal(await badge.getAttribute('data-badge-mode'),'3d');
 if(await badge.getAttribute('data-badge-side')!=='back')await badge.getByRole('button',{name:m.badge.flip,exact:true}).click();
 await page.waitForFunction(()=>Math.cos(+document.querySelector('[data-hanging-badge]').dataset.badgeYaw)<-.95);await settle(badge);assert(Math.cos((await pose(badge)).yaw)<-.95);
 await page.locator('#home').screenshot({path:`artifacts/phase17/${locale}-${width}-back.png`});
 const flip=badge.getByRole('button',{name:m.badge.flip,exact:true});await flip.focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>Math.cos(+document.querySelector('[data-hanging-badge]').dataset.badgeYaw)>.95);await settle(badge);assert(Math.cos((await pose(badge)).yaw)>.95);
 const handle=badge.getByRole('button',{name:m.badge.dragLabel,exact:true});await handle.focus();await page.keyboard.press('ArrowRight');await page.waitForFunction(()=>+document.querySelector('[data-hanging-badge]').dataset.badgeSpeed>.08);await settle(badge);
 let touch=false,scroll=false;
 if(width===390){
  await handle.scrollIntoViewIfNeeded();const hb=await handle.boundingBox();const cdp=await context.newCDPSession(page);const hx=hb.x+hb.width/2,hy=hb.y+hb.height/2;
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:hx,y:hy}]});
  for(let i=1;i<=12;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:hx+60*i/12,y:hy-85*i/12}]});
  await page.waitForTimeout(250);const moving=await pose(badge);assert(moving.dragging);assert(Math.abs(moving.x)>.06||Math.abs(moving.y+.3)>.06);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await settle(badge);touch=true;
  await canvas.scrollIntoViewIfNeeded();const bounds=await canvas.boundingBox(),before=await page.evaluate(()=>scrollY);
  const sx=bounds.x+bounds.width/2,sy=Math.min(700,bounds.y+bounds.height*.6);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:sx,y:sy}]});
  for(let i=1;i<=12;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:sx,y:sy-i*12}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(400);assert(await page.evaluate(()=>scrollY)>before+25,'normal vertical swipe over canvas scrolls page');scroll=true;await cdp.detach();
 }
 const strip=page.locator('[data-hero-ai-strip]');await strip.getByRole('button',{name:m.hero.talk,exact:true}).click();await page.getByRole('dialog').waitFor();assert.equal(await page.locator('dialog:modal').count(),1);await page.keyboard.press('Escape');
 for(const topic of ['about','projects','experience']){await strip.getByRole('button',{name:m.hero.ai.topics[topic],exact:true}).click();await page.getByRole('dialog').getByText(m.askChris.suggestions[topic],{exact:true}).waitFor();await page.keyboard.press('Escape');}
 assert.deepEqual(await page.evaluate(()=>[window.__mic,window.__tokens]),[0,0]);
 const shifts=await page.evaluate(()=>window.__shifts);assert(shifts<.03,`layout shift ${shifts}`);
 await page.locator('header').getByRole('link',{name:locale==='en'?m.nav.switchKo:m.nav.switchEn,exact:true}).click();await page.waitForURL(`**/${locale==='en'?'ko':'en'}**`);
 assert.deepEqual(errors,[]);results.push({locale,width,initial,dragged,released,settled,touch,normalScroll:scroll,flipAndKeyboard:true,sharedAssistant:true,layoutShift:shifts,errors,warnings});console.log('PASS',locale,width);await context.close();
}
for(const mode of ['reduced-motion','no-webgl','context-loss']){
 const context=await browser.newContext({viewport:{width:390,height:1000},reducedMotion:mode==='reduced-motion'?'reduce':'no-preference'});
 if(mode==='no-webgl')await context.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){if(type==='webgl2'||type==='webgl')return null;return get.call(this,type,...args);};});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(`${base}/en`);const badge=page.locator('[data-hanging-badge]');
 if(mode==='context-loss'){await page.locator('[data-badge-mode="3d"]').waitFor({timeout:45000});await badge.locator('canvas').evaluate(canvas=>canvas.dispatchEvent(new Event('webglcontextlost',{cancelable:true})));}
 await page.locator('[data-badge-mode="static"] [data-static-badge] img').waitFor();
 await badge.getByRole('button',{name:'Flip Badge',exact:true}).click();assert.equal(await badge.getAttribute('data-badge-side'),'back');await badge.getByText('Full-Stack Developer',{exact:false}).first().waitFor();
 await badge.screenshot({path:`artifacts/phase17/fallback-${mode}.png`});await checkLayout(page,390);assert.deepEqual(errors,[]);results.push({mode,staticFallback:true,flip:true,noOverflow:true,errors});console.log('PASS',mode);await context.close();
}
await writeFile('artifacts/phase17/results.json',JSON.stringify(results,null,2));
}finally{await browser.close();}
