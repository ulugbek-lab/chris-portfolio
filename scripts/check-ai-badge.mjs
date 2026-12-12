import { chromium } from '@playwright/test';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const base=process.env.PORTFOLIO_PREVIEW_URL||'http://localhost:3000';
await mkdir('artifacts/ai-hero',{recursive:true});const browser=await chromium.launch({channel:'chrome',headless:true});const results=[];
try{for(const locale of ['en','ko'])for(const width of [1440,1280,768,390]){
 const context=await browser.newContext({viewport:{width,height:1000}});const page=await context.newPage();page.setDefaultNavigationTimeout(120000);const errors=[],ai=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/\/api\/|generativelanguage|posthog/i.test(r.url()))ai.push(r.url());});
 await page.addInitScript(()=>{window.__roll=[];const sample=()=>{const el=document.querySelector('[data-hanging-badge]');if(el?.dataset.badgeRoll)window.__roll.push({t:performance.now(),roll:+el.dataset.badgeRoll,intro:el.dataset.badgeIntro});requestAnimationFrame(sample);};requestAnimationFrame(sample);});
 const m=JSON.parse(await readFile(`messages/${locale}.json`,'utf8'));await page.goto(`${base}/${locale}`);const badge=page.locator('[data-hanging-badge]');
 await badge.scrollIntoViewIfNeeded();await page.locator('[data-badge-mode="3d"]').waitFor({timeout:45000});await page.waitForFunction(()=>document.querySelector('[data-hanging-badge]').dataset.badgeIntro==='applied');
 await page.waitForTimeout(1600);const maxRoll=await page.evaluate(()=>Math.max(...window.__roll.map(s=>Math.abs(s.roll)))*180/Math.PI);console.log('INTRO',locale,width,Math.round(maxRoll*10)/10);
 assert(maxRoll>.5&&maxRoll<10,'one small physical introduction');
 const flip=badge.getByRole('button',{name:m.badge.flip,exact:true});await flip.evaluate(el=>el.addEventListener('click',()=>{window.__flipAt=performance.now();},{once:true}));await flip.click();await page.waitForFunction(()=>Math.cos(+document.querySelector('[data-hanging-badge]').dataset.badgeYaw)<-.99);const flipMs=await page.evaluate(()=>Math.round(performance.now()-window.__flipAt));assert(flipMs<1000);console.log('FLIP',locale,width,flipMs);await flip.click();await page.waitForFunction(()=>Math.cos(+document.querySelector('[data-hanging-badge]').dataset.badgeYaw)>.99);
 const handle=badge.getByRole('button',{name:m.badge.dragLabel,exact:true});await handle.scrollIntoViewIfNeeded();const r=await handle.boundingBox();await page.mouse.move(r.x+r.width/2,r.y+r.height/2);await page.mouse.down();await page.mouse.move(r.x+r.width/2+60,r.y+r.height/2-35,{steps:12});await page.waitForFunction(()=>document.querySelector('[data-hanging-badge]').dataset.badgeDragging==='true'&&Math.abs(+document.querySelector('[data-hanging-badge]').dataset.badgeX)>.08);await page.mouse.up();await page.waitForFunction(()=>+document.querySelector('[data-hanging-badge]').dataset.badgeSpeed<.08);
 assert.equal(await badge.getAttribute('data-badge-intro'),'applied');assert.deepEqual(ai,[]);assert.deepEqual(errors,[]);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 await badge.screenshot({path:`artifacts/ai-hero/${locale}-${width}-badge.png`});results.push({locale,width,intro:true,maxRollDegrees:maxRoll,flip:true,flipMs,drag:true,noUnexpectedRequests:true,errors});console.log('PASS badge',locale,width);await context.close();
}
await writeFile('artifacts/ai-hero/badge-results.json',JSON.stringify(results,null,2));}finally{await browser.close();}
