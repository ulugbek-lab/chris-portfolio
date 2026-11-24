import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const browser=await chromium.launch({channel:'chrome',headless:true});
const report={};
try{
 const dev=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});dev.setDefaultTimeout(30000);dev.setDefaultNavigationTimeout(60000);
 const errors=[];dev.on('pageerror',error=>errors.push(error.message));dev.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
 await dev.goto('http://localhost:3000',{waitUntil:'networkidle'});
 await dev.locator('[data-portrait-frame] img').evaluate(img=>img.decode());
 const response=await dev.request.get('http://localhost:3000/profile/profile.webp',{timeout:30000});
 report.dev=await dev.evaluate(()=>({brands:document.querySelectorAll('img[src*="/brands/"]').length,heroFont:getComputedStyle(document.querySelector('h1')).fontWeight,portrait:document.querySelector('[data-portrait-frame] img').naturalWidth,texture:getComputedStyle(document.body,'::before').opacity}));
 report.dev.portraitStatus=response.status();report.dev.errors=errors;
 if(report.dev.brands!==74||report.dev.portraitStatus!==200||errors.length)throw new Error(JSON.stringify(report));
 await dev.screenshot({path:'artifacts/portfolio/phase6-live-dev-1440.png'});await dev.close();
 report.counts=[];
 for(const reducedMotion of ['no-preference','reduce']){
  const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion});page.setDefaultNavigationTimeout(60000);
  await page.goto('http://localhost:3100',{waitUntil:'networkidle'});
  const stats=page.locator('#about [class*="stat"] > span[aria-hidden]');
  await stats.first().scrollIntoViewIfNeeded();
  const samples=[];for(let index=0;index<8;index++){samples.push(await stats.allTextContents());await page.waitForTimeout(180);}
  report.counts.push({reducedMotion,samples});
  if(samples.at(-1).join(',')!=='5,3,26,3')throw new Error('Count-up final values incorrect');
  if(reducedMotion==='reduce'&&samples.some(sample=>sample.join(',')!=='5,3,26,3'))throw new Error('Reduced-motion count-up is animated');
  if(reducedMotion==='no-preference'&&samples.every(sample=>sample.join(',')==='5,3,26,3'))throw new Error('Count-up did not run');
  await page.getByRole('button',{name:'Databases',exact:true}).focus();await page.keyboard.press('Enter');
  if(await page.getByRole('button',{name:'Databases',exact:true}).getAttribute('aria-pressed')!=='true')throw new Error('Keyboard toolkit filter failed');
  await page.close();
 }
 await writeFile('artifacts/portfolio/phase6-runtime.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
}finally{await browser.close();}
