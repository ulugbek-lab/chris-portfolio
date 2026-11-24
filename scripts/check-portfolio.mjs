import { chromium } from '@playwright/test';
import { writeFile, readFile } from 'node:fs/promises';
const browser=await chromium.launch({channel:'chrome',headless:true});
const results=process.env.QA_MOTION?JSON.parse(await readFile('artifacts/portfolio/phase7-layout.json','utf8')):[];
const base=process.env.PORTFOLIO_PREVIEW_URL??'http://localhost:3100';
const finalValues=['3+','12+','30+','4'];
try{
 for(const reducedMotion of (process.env.QA_MOTION?[process.env.QA_MOTION]:['reduce','no-preference']))for(const width of [1440,768,390]){
  console.log(`Checking ${width}px / ${reducedMotion}`);
  const context=await browser.newContext({viewport:{width,height:1000},reducedMotion,permissions:['clipboard-read','clipboard-write']});
  const page=await context.newPage();page.setDefaultTimeout(25000);page.setDefaultNavigationTimeout(60000);
  const errors=[];page.on('pageerror',error=>errors.push(error.message));page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
  await page.goto(base,{waitUntil:'networkidle'});
  for(const image of await page.locator('#home [data-portrait-frame] img,#about img,#projects img[data-project-image]').all()){await image.scrollIntoViewIfNeeded();await image.evaluate(img=>img.decode());}
  for(const section of await page.locator('main section[id]').all())await section.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1300);await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(750);
  const layout=await page.evaluate(()=>{
   const rect=element=>{const r=element.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom};};
   return{
    viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,
    portraits:[...document.querySelectorAll('#home [data-portrait-frame] img,#about img')].map(img=>({loaded:img.complete&&img.naturalWidth>0,src:img.currentSrc,...rect(img)})),
    projectImages:[...document.querySelectorAll('#projects img[data-project-image]')].map(img=>({loaded:img.complete&&img.naturalWidth>0,...rect(img)})),
    sections:[...document.querySelectorAll('main section[id]')].map(section=>({id:section.id,...rect(section)})),
    headings:[...document.querySelectorAll('main h1,main h2')].map(heading=>({text:heading.textContent,overflow:heading.scrollWidth>heading.clientWidth+1,...rect(heading)})),
    stats:[...document.querySelectorAll('[data-statistic]')].map(element=>({label:element.dataset.statistic,value:element.querySelector('span[aria-hidden]').textContent})),
    buttons:[...document.querySelectorAll('.button')].map(button=>({text:button.textContent,overflow:button.scrollWidth>button.clientWidth,...rect(button)})),
    brokenAnchors:[...document.querySelectorAll('a[href^="#"]')].filter(a=>a.hash&&!document.getElementById(a.hash.slice(1))).map(a=>a.hash),
    skillsPresent:!!document.getElementById('skills')||!!document.querySelector('a[href="#skills"]'),
    serviceBadges:[...document.querySelectorAll('[data-service]')].map(row=>row.querySelectorAll('[data-tone="light"]').length),
    nav:[...document.querySelectorAll('nav[aria-label="Main navigation"] a')].map(a=>a.textContent),
   };
  });
  if(layout.documentWidth>width||layout.portraits.length!==2||layout.portraits.some(image=>!image.loaded||!image.src.includes('chris-photo'))||layout.projectImages.length!==5||layout.projectImages.some(image=>!image.loaded)||layout.buttons.some(button=>button.overflow)||layout.brokenAnchors.length||layout.skillsPresent||errors.length)throw new Error(JSON.stringify({width,reducedMotion,errors,layout}));
  if(JSON.stringify(layout.stats.map(stat=>stat.value))!==JSON.stringify(finalValues))throw new Error('Statistics incorrect');
  if(JSON.stringify(layout.nav)!==JSON.stringify(['Home','About','Services','Projects','Experience','Contact']))throw new Error('Navigation order incorrect');
  if(JSON.stringify(layout.serviceBadges)!==JSON.stringify([12,13,11]))throw new Error('Service technology badges missing');
  for(const heading of layout.headings)if(heading.right>width+1||heading.x< -1||heading.overflow)throw new Error('Heading overflow '+heading.text);
  for(let i=1;i<layout.sections.length;i++)if(layout.sections[i].y<layout.sections[i-1].bottom-2)throw new Error('Overlapping sections');
  const portraitStatus=(await page.request.get(`${base}/profile/chris-photo.webp`)).status();if(portraitStatus!==200)throw new Error('Portrait asset unavailable');
  await page.screenshot({path:`artifacts/portfolio/phase7-${width}${reducedMotion==='reduce'?'-reduced':''}.png`,fullPage:true});
  if(reducedMotion==='reduce'){
   await page.screenshot({path:`artifacts/portfolio/phase7-hero-${width}.png`});
   for(const id of ['about','services','projects','experience','contact']){const section=page.locator(`#${id}`);await section.scrollIntoViewIfNeeded();await section.screenshot({style:'header, .skip-link, nextjs-portal { visibility:hidden!important; }',path:`artifacts/portfolio/phase7-${id}-${width}.png`});}
   await page.locator('footer').scrollIntoViewIfNeeded();await page.screenshot({path:`artifacts/portfolio/phase7-footer-${width}.png`});
  }
  // All currently rendered technology logos must decode after their sections enter view.
  for(const section of await page.locator('[data-marquee],#services,#projects,#experience,#contact').all()){
   await section.scrollIntoViewIfNeeded();
   for(const image of await section.locator('img[src*="/brands/"]').all()){await image.evaluate(img=>{img.loading='eager';return img.decode();});}
  }
  const experience=page.locator('#experience');const text=await experience.innerText();
  if(text.includes('Dong-A University')||!text.includes('FURONG UPTECH SOLUTION CO., LTD')||!text.includes('NEXTBRAIN LLC')||!text.includes('May 2024 — Jun 2026')||!text.includes('Jan 2021 — Jan 2022'))throw new Error('Work history incorrect');
  if(/850|320\s?ms|40%|80%|\$30k|\$5k|3\.2 seconds|35%/.test(text))throw new Error('Illustrative metrics leaked');
  const toggles=experience.locator('button[aria-expanded]');if(await toggles.count()!==2||await toggles.first().getAttribute('aria-expanded')!=='true')throw new Error('Accordion initial state incorrect');
  await toggles.nth(1).scrollIntoViewIfNeeded();await toggles.nth(1).focus();await page.keyboard.press('Enter');await page.waitForTimeout(400);
  if(await toggles.nth(1).getAttribute('aria-expanded')!=='true'||await toggles.first().getAttribute('aria-expanded')!=='false')throw new Error('Accordion switching failed');
  const panel=page.locator('#experience-panel-nextbrain');if(await panel.evaluate(element=>element.scrollHeight>element.clientHeight+2))throw new Error('Experience content clipped');
  if(reducedMotion==='reduce')await experience.screenshot({style:'header,.skip-link{visibility:hidden!important;}',path:`artifacts/portfolio/phase7-nextbrain-${width}.png`});
  await page.keyboard.press('Enter');await page.waitForTimeout(400);if(await toggles.nth(1).getAttribute('aria-expanded')!=='false')throw new Error('Accordion close failed');
  const contact=page.locator('#contact');
  if(await contact.locator('a[href="mailto:bekievbek02@gmail.com"]').count()<1||await contact.locator('a[href="tel:+821082906032"]').count()!==1||await contact.getByRole('link',{name:/GitHub/}).count()!==1)throw new Error('Contact links incorrect');
  if(await page.locator('footer a[href="tel:+821082906032"]').count()!==1||await page.locator('footer a[href="mailto:bekievbek02@gmail.com"]').count()!==1)throw new Error('Footer contact links incorrect');
  if(await page.locator('a[href*="kakao"]').count())throw new Error('Unverified Kakao URL');
  await contact.getByRole('button',{name:'Copy KakaoTalk ID',exact:true}).click();
  if(await page.evaluate(()=>navigator.clipboard.readText())!=='ulugbek_4245')throw new Error('Clipboard value incorrect');
  if(!await contact.getByRole('status').getByText('ID copied',{exact:true}).isVisible())throw new Error('Copy feedback missing');
  // Pointer tilt: enabled only on normal-motion desktop, with spring return.
  const portrait=page.locator('[data-portrait-scene]');await portrait.scrollIntoViewIfNeeded();await page.mouse.move(1,1);await page.waitForTimeout(700);
  const before=await portrait.evaluate(element=>getComputedStyle(element).transform);
  const bounds=await portrait.boundingBox();await page.mouse.move(bounds.x+bounds.width*.82,bounds.y+bounds.height*.18);await page.waitForTimeout(350);
  const during=await portrait.evaluate(element=>getComputedStyle(element).transform);
  const enabled=await portrait.getAttribute('data-tilt-enabled');
  if(width>=1024&&reducedMotion==='no-preference'){if(enabled!=='true'||before===during)throw new Error('Desktop tilt did not respond');}
  else if(enabled!=='false'||before!==during)throw new Error('Tilt active on mobile or reduced motion');
  await page.mouse.move(1,1);await page.waitForTimeout(800);
  const neutral=await portrait.evaluate(element=>{const t=getComputedStyle(element).transform;if(t==='none')return true;const m=new DOMMatrix(t);return Math.abs(m.m12)+Math.abs(m.m13)+Math.abs(m.m21)+Math.abs(m.m23)+Math.abs(m.m31)+Math.abs(m.m32)<.02;});
  if(!neutral)throw new Error('Portrait did not return to neutral');
  if(width<1024){const toggle=page.getByRole('button',{name:'Open navigation'});await toggle.click();await page.getByRole('navigation',{name:'Mobile navigation'}).getByRole('link',{name:'Projects',exact:true}).focus();await page.keyboard.press('Escape');if(await toggle.getAttribute('aria-expanded')!=='false'||!await toggle.evaluate(element=>element===document.activeElement))throw new Error('Menu keyboard handling failed');await toggle.click();await page.getByRole('navigation',{name:'Mobile navigation'}).getByRole('link',{name:'Projects',exact:true}).click();}
  else await page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:'Projects',exact:true}).click();
  await page.waitForFunction(()=>location.hash==='#projects');
  await page.locator('#projects img[data-project-image]').first().hover();await page.waitForTimeout(350);
  const projectHover=await page.locator('#projects img[data-project-image]').first().evaluate(image=>getComputedStyle(image.parentElement).transform);
  if(reducedMotion==='no-preference'&&projectHover==='none')throw new Error('Project image hover failed');
  if(errors.length)throw new Error(JSON.stringify(errors));
  results.push({width,reducedMotion,portraitStatus,tilt:{enabled,before,during,neutral},projectHover,layout,errors});
  await writeFile('artifacts/portfolio/phase7-layout.json',JSON.stringify(results,null,2));await context.close();
 }
 console.log(JSON.stringify(results.map(result=>({width:result.width,motion:result.reducedMotion,portrait:result.portraitStatus,stats:result.layout.stats.map(stat=>stat.value),badges:result.layout.serviceBadges,skillsRemoved:!result.layout.skillsPresent,tilt:result.tilt.enabled,errors:result.errors})),null,2));
}finally{await browser.close();}
