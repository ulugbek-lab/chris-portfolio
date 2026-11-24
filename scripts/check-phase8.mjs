import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
const en=JSON.parse(await readFile('messages/en.json','utf8')),ko=JSON.parse(await readFile('messages/ko.json','utf8'));
function keys(value,prefix=''){return Object.entries(value).flatMap(([key,v])=>typeof v==='object'?keys(v,`${prefix}${key}.`):[`${prefix}${key}`]);}
assert.deepEqual(keys(en),keys(ko),'Translation coverage differs');
const base=process.env.PORTFOLIO_PREVIEW_URL??'http://localhost:3100';
const browser=await chromium.launch({channel:'chrome',headless:true});const results=[];
await mkdir('artifacts/portfolio',{recursive:true});
try{
 const initial=await browser.newPage();await initial.goto(base,{waitUntil:'load'});assert.equal(new URL(initial.url()).pathname,'/en');await initial.goto(`${base}/fr`,{waitUntil:'load'});assert.equal(new URL(initial.url()).pathname,'/en');await initial.close();
 for(const reducedMotion of ['reduce','no-preference'])for(const locale of ['en','ko'])for(const width of [1440,768,390]){
  console.log(`Checking ${locale} / ${width}px / ${reducedMotion}`);const m=locale==='en'?en:ko;
  const context=await browser.newContext({viewport:{width,height:1000},reducedMotion,permissions:['clipboard-read','clipboard-write']});const page=await context.newPage();page.setDefaultTimeout(15000);page.setDefaultNavigationTimeout(60000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text());});
  await page.goto(`${base}/${locale}`,{waitUntil:'load'});
  assert.equal(await page.locator('html').getAttribute('lang'),locale);assert.equal(await page.title(),m.meta.title);
  assert.equal(await page.locator('meta[name="description"]').getAttribute('content'),m.meta.description);
  assert.equal(await page.locator('meta[property="og:locale"]').getAttribute('content'),locale==='ko'?'ko_KR':'en_US');
  assert.equal(await page.locator('link[rel="alternate"][hreflang="ko"]').getAttribute('href'),'/ko');
  await page.locator('#home').getByText('Ulugbek Toshtemirov',{exact:true}).waitFor();await page.locator('#home').getByText('Chris',{exact:true}).waitFor();
  assert.equal(await page.locator('#home').getByRole('link',{name:m.common.viewProjects,exact:true}).count(),1);
  for(const label of [m.common.downloadResume,m.common.downloadPortfolio])assert(await page.locator('#home').getByRole('button',{name:new RegExp(label)}).isDisabled());
  for(const section of await page.locator('main section[id]').all()){await section.evaluate(el=>el.scrollIntoView({behavior:'instant',block:'start'}));await page.waitForTimeout(reducedMotion==='reduce'?10:150);}
  await page.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(img=>{img.loading='eager';return img.decode();})));
  await page.waitForTimeout(1300);await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(650);
  const layout=await page.evaluate(()=>({width:innerWidth,documentWidth:document.documentElement.scrollWidth,brokenImages:[...document.images].filter(img=>!img.complete||!img.naturalWidth).map(img=>img.src),headings:[...document.querySelectorAll('h1,h2,h3')].filter(el=>{const r=el.getBoundingClientRect();return r.right>innerWidth+1||r.left< -1||el.scrollWidth>el.clientWidth+2;}).map(el=>el.textContent),buttons:[...document.querySelectorAll('#home .button')].map(el=>({text:el.textContent,overflow:el.scrollWidth>el.clientWidth+1})),stats:[...document.querySelectorAll('[data-statistic] > span')].map(el=>el.textContent),services:getComputedStyle(document.getElementById('services')).backgroundColor,skills:!!document.getElementById('skills'),badAnchors:[...document.querySelectorAll('a[href^="#"]')].filter(a=>!document.getElementById(a.hash.slice(1))).map(a=>a.hash)}));
  assert.equal(layout.documentWidth,width);assert.deepEqual(layout.brokenImages,[]);assert.deepEqual(layout.headings,[]);assert(!layout.buttons.some(b=>b.overflow));assert.equal(layout.buttons.length,3);assert.deepEqual(layout.stats,['3+','12+','30+','4']);assert.equal(layout.services,'rgb(11, 14, 23)');assert(!layout.skills);assert.deepEqual(layout.badAnchors,[]);
  await page.screenshot({path:`artifacts/portfolio/phase8-${locale}-hero-${width}.png`});
  const aboutText=await page.locator('#about').innerText();assert(aboutText.includes(m.about.university));assert(!/2026|졸업|Graduated/.test(aboutText));
  for(const [id,copy] of Object.entries(m.projects.content)){const card=page.locator(`[data-project="${id}"]`);assert((await card.innerText()).includes(copy.problem));assert((await card.innerText()).includes(copy.solution));assert.equal(await card.locator('img[data-project-image]').getAttribute('alt'),copy.imageAlt);}
  assert.equal(await page.locator('#projects article').count(),5);
  const experience=page.locator('#experience');assert(!(await experience.innerText()).includes('Dong-A'));assert((await experience.innerText()).includes(m.experience.content['furong-uptech'].summary));
  const toggles=experience.locator('button[aria-expanded]');assert.equal(await toggles.first().getAttribute('aria-expanded'),'true');await toggles.nth(1).focus();await page.keyboard.press('Enter');await page.waitForTimeout(450);assert((await experience.innerText()).includes(m.experience.content.nextbrain.summary));
  assert(!(await page.locator('#experience-panel-nextbrain').evaluate(el=>el.scrollHeight>el.clientHeight+2)));
  await experience.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(img=>{img.loading='eager';return img.decode();})));
  if(reducedMotion==='reduce')await experience.screenshot({path:`artifacts/portfolio/phase8-${locale}-experience-${width}.png`,style:'header,.skip-link{visibility:hidden!important}'});
  await toggles.first().click();await page.waitForTimeout(450);
  const contact=page.locator('#contact');assert.equal(await contact.locator('a[href="tel:+821082906032"]').count(),1);assert.equal(await contact.locator('a[href="mailto:bekievbek02@gmail.com"]').count(),2);assert((await contact.innerText()).includes(m.contact.location));assert.equal(await contact.locator('a[href="https://github.com/ulugbek-lab"]').count(),1);assert.equal(await contact.locator('a[href*="kakao"]').count(),0);
  await contact.getByRole('button',{name:m.common.copy,exact:true}).click();assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'ulugbek_4245');await contact.getByRole('status').getByText(m.common.copied,{exact:true}).waitFor();
  const marquee=page.locator('[data-marquee]');assert.equal(await marquee.locator('button').count(),0);await marquee.locator('[role="group"]').focus();if(reducedMotion==='no-preference')assert.equal(await page.locator('[data-marquee-track]').evaluate(el=>getComputedStyle(el).animationPlayState),'paused');await page.locator('#home a').first().focus();await page.mouse.move(1,1);
  if(reducedMotion==='reduce')assert.equal(await page.locator('[data-marquee-track]').evaluate(el=>getComputedStyle(el).animationName),'none');
  const toggle=page.getByRole('button',{name:m.nav.open,exact:true});
  if(width<1024){await toggle.click();await page.getByRole('navigation',{name:m.nav.mobile}).getByRole('link',{name:m.nav.projects,exact:true}).focus();await page.keyboard.press('Escape');assert.equal(await toggle.getAttribute('aria-expanded'),'false');assert(await toggle.evaluate(el=>el===document.activeElement));await toggle.click();await page.getByRole('navigation',{name:m.nav.mobile}).getByRole('link',{name:m.nav.projects,exact:true}).click();}
  else await page.getByRole('navigation',{name:m.nav.main}).getByRole('link',{name:m.nav.projects,exact:true}).click();
  await page.waitForURL(`**/${locale}#projects`);await page.waitForTimeout(700);
  const other=locale==='en'?'ko':'en';await page.getByRole('group',{name:m.nav.language}).getByRole('link',{name:other==='ko'?m.nav.switchKo:m.nav.switchEn,exact:true}).click();await page.waitForURL(`**/${other}#projects`);await page.waitForLoadState('domcontentloaded');assert.equal(await page.locator('html').getAttribute('lang'),other);await page.reload({waitUntil:'load'});assert.equal(await page.locator('html').getAttribute('lang'),other);await page.goto(base,{waitUntil:'load'});assert.equal(new URL(page.url()).pathname,`/${other}`);
  await page.goto(`${base}/${locale}`,{waitUntil:'load'});for(const section of await page.locator('main section[id]').all())await section.evaluate(el=>el.scrollIntoView({behavior:'instant'}));await page.waitForTimeout(1500);await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(500);
  await page.screenshot({path:`artifacts/portfolio/phase8-${locale}-${width}${reducedMotion==='reduce'?'-reduced':''}.png`,fullPage:true});
  if(reducedMotion==='reduce'){await page.screenshot({path:`artifacts/portfolio/phase8-${locale}-hero-${width}.png`});for(const id of ['about','services','contact'])await page.locator(`#${id}`).screenshot({path:`artifacts/portfolio/phase8-${locale}-${id}-${width}.png`,style:'header,.skip-link{visibility:hidden!important}'});}
  assert.deepEqual(errors,[]);results.push({locale,width,reducedMotion,layout,errors});await writeFile('artifacts/portfolio/phase8-results.json',JSON.stringify(results,null,2));await context.close();
 }
 console.log(JSON.stringify(results.map(({locale,width,reducedMotion,errors})=>({locale,width,reducedMotion,errors})),null,2));
}finally{await browser.close();}
