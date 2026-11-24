import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
const reducedMotion=process.env.QA_MOTION??'reduce';
const browser=await chromium.launch({channel:'chrome',headless:true});const results=[];
try{for(const locale of ['en','ko'])for(const width of [1440,768,390]){
 const page=await browser.newPage({viewport:{width,height:1000},reducedMotion});const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text());});
 await page.goto(`http://localhost:3100/${locale}`,{waitUntil:'load',timeout:60000});
 for(const section of await page.locator('main section[id]').all())await section.evaluate(el=>el.scrollIntoView({behavior:'instant'}));
 await page.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(img=>{img.loading='eager';return img.decode();})));
 await page.waitForTimeout(1500);await page.evaluate(()=>{document.activeElement?.blur();scrollTo({top:0,behavior:'instant'});});
 const numbers=await page.locator('[data-service] > div > span').evaluateAll(els=>els.map(el=>{const range=document.createRange();range.selectNodeContents(el);return {text:el.textContent,lines:range.getClientRects().length,whiteSpace:getComputedStyle(el).whiteSpace};}));
 assert.equal(numbers.length,3);assert(numbers.every(n=>n.whiteSpace==='nowrap'&&n.lines===1));
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
 if(locale==='ko'){assert((await page.locator('#services').innerText()).includes('LLM 연동'));assert((await page.locator('#services').innerText()).includes('RAG / 임베딩'));}
 await page.screenshot({path:`artifacts/portfolio/phase8-${locale}-${width}${reducedMotion==='reduce'?'-reduced':''}.png`,fullPage:true});await page.screenshot({path:`artifacts/portfolio/phase8-${locale}-hero-${width}.png`});
 for(const id of ['about','services','contact'])await page.locator(`#${id}`).screenshot({path:`artifacts/portfolio/phase8-${locale}-${id}-${width}.png`,style:'header,.skip-link{visibility:hidden!important}'});
 assert.deepEqual(errors,[]);results.push({locale,width,numbers,errors});await page.close();console.log(`${locale} ${width}: final layout passed`);
}await writeFile(`artifacts/portfolio/phase8-visual-${reducedMotion}-results.json`,JSON.stringify(results,null,2));}finally{await browser.close();}
