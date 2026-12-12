import { chromium } from '@playwright/test';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const base=process.env.PORTFOLIO_PREVIEW_URL||'http://localhost:3000';
await mkdir('artifacts/ai-hero',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});const results=[];
try {
 for(const locale of ['en','ko'])for(const width of [1440,1280,768,390]) {
  const context=await browser.newContext({viewport:{width,height:1000},reducedMotion:'reduce'});
  await context.addInitScript(()=>{window.__micCalls=0;if(navigator.mediaDevices){const get=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getUserMedia=(...args)=>{window.__micCalls++;return get(...args);};}});
  const page=await context.newPage();page.setDefaultNavigationTimeout(120000);const errors=[],consoleErrors=[],aiRequests=[],posthog=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')consoleErrors.push(m.text());});page.on('request',r=>{if(/\/api\/|generativelanguage|googleapis.com.*generate/i.test(r.url()))aiRequests.push(r.url());if(/posthog/i.test(r.url()))posthog.push(r.url());});
  const m=JSON.parse(await readFile(`messages/${locale}.json`,'utf8'));await page.goto(`${base}/${locale}`);
  const root=page.locator('[data-yuki-text]'),input=page.getByRole('textbox',{name:m.yukiText.label,exact:true}),answer=page.locator('[data-yuki-answer]'),content=answer.locator('[data-yuki-content]');
  await input.waitFor();assert.equal(await page.locator('[data-hero-ai-strip]').count(),0);assert.equal(await answer.count(),0);assert.equal(await page.evaluate(()=>window.__micCalls),0);assert.deepEqual(aiRequests,[]);
  await page.screenshot({path:`artifacts/ai-hero/${locale}-${width}-initial.png`});
  await input.fill('   ');assert(await root.getByRole('button',{name:m.yukiText.send,exact:true}).isDisabled());await input.press('Enter');assert.equal(await answer.count(),0);
  await input.fill('ClarityLM');await input.press('Enter');await content.getByText(m.projects.content.claritylm.description,{exact:false}).waitFor();assert.equal(await answer.getByRole('link',{name:'ClarityLM',exact:true}).getAttribute('href'),'#claritylm-title');
  const height=await answer.evaluate(el=>el.getBoundingClientRect().height);assert(height>=232&&height<=420);
  await answer.getByRole('button',{name:m.yukiText.close,exact:true}).click();assert.equal(await answer.count(),0);assert(await input.evaluate(el=>document.activeElement===el));
  for(const topic of ['projects','stack','experience','education']) {
   await root.getByRole('button',{name:m.yukiText.suggestions[topic],exact:true}).click();
   const expected=topic==='projects'?'SafeTruckAI':topic==='stack'?m.yukiText.stackIntro:topic==='experience'?'FURONG UPTECH':m.yukiText.education;
   await content.getByText(expected,{exact:false}).first().waitFor();assert(await answer.evaluate(el=>el.getBoundingClientRect().height<=420));
  }
  await input.fill('Tell me private salary details');await input.press('Enter');await content.getByText(m.yukiText.unknown,{exact:true}).waitFor();
  await input.fill('SafeTruckAI');await root.getByRole('button',{name:m.yukiText.send,exact:true}).click();await content.getByText(m.projects.content.safetruckai.description,{exact:false}).waitFor();
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.screenshot({path:`artifacts/ai-hero/${locale}-${width}-answer.png`});
  await root.getByRole('button',{name:m.hero.talk,exact:true}).click();await page.getByRole('heading',{name:m.askChris.title,exact:true}).waitFor();await page.keyboard.press('Escape');await page.getByRole('dialog').waitFor({state:'hidden'});
  assert.equal(await page.evaluate(()=>window.__micCalls),0);assert.deepEqual(aiRequests,[]);assert.deepEqual(posthog,[]);assert.deepEqual(errors,[]);assert.deepEqual(consoleErrors,[]);
  assert.equal(await page.locator('#home').getByRole('link',{name:m.common.viewProjects,exact:true}).getAttribute('href'),'#projects');
  assert.equal(await page.locator('#home').getByRole('link',{name:'GitHub',exact:true}).getAttribute('href'),'https://github.com/ulugbek-lab');
  const pdf=await context.request.get(`${base}/documents/resume-ko.pdf`);assert.equal(pdf.status(),200);
  results.push({locale,width,typedAnswer:true,presets:true,unknownHandled:true,closeAndFocus:true,boundedAnswer:height,noAiRequests:true,noAutoMicrophone:true,modal:true,noOverflow:true,errors});console.log('PASS',locale,width);await context.close();
 }
 // Exercise a real module-load failure; no fake server or generated answers.
 const context=await browser.newContext({reducedMotion:'reduce'}),page=await context.newPage();const m=JSON.parse(await readFile('messages/en.json','utf8'));await page.goto(`${base}/en`);const input=page.getByRole('textbox',{name:m.yukiText.label,exact:true});await input.fill('ClarityLM');await page.route('**/_next/static/chunks/**',route=>route.abort());await input.press('Enter');await page.getByRole('alert').filter({hasText:m.yukiText.error}).waitFor();results.push({chunkFailureHandled:true});await context.close();
 await writeFile('artifacts/ai-hero/results.json',JSON.stringify(results,null,2));
}finally{await browser.close();}
