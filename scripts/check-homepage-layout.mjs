import { chromium } from '@playwright/test';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const base = process.env.PORTFOLIO_PREVIEW_URL || 'http://localhost:3000';
await mkdir('artifacts/homepage-layout', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const results = [];
try {
  for (const locale of ['en','ko']) for (const width of [1440,1280,768,390]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion:'reduce' });
    const page = await context.newPage(); page.setDefaultNavigationTimeout(120000);
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const m=JSON.parse(await readFile(`messages/${locale}.json`,'utf8'));
    await page.goto(`${base}/${locale}`);
    await page.locator('[data-static-badge]').waitFor();
    const rect = async locator => locator.evaluate(el => { const r=el.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}; });
    const navbar=await rect(page.locator('header').first());
    const hero=await rect(page.locator('.homepage-shell'));
    const yuki=await rect(page.locator('[data-yuki-text]'));
    const title=await rect(page.locator('#hero-title'));
    const badge=await rect(page.locator('[data-hanging-badge]'));
    assert(Math.abs(navbar.x-hero.x)<1&&Math.abs(navbar.width-hero.width)<1,'navbar/hero boundaries match');
    assert(Math.abs(yuki.x-title.x)<1&&Math.abs(yuki.width-title.width)<1,'Ask Yuki fills the text column');
    assert(Math.abs(title.x-hero.x)<1,'headline starts at the shared boundary');
    assert(Math.abs(hero.x-(width-hero.right))<1,'equal margins');
    assert(yuki.y>title.bottom,'Ask Yuki follows the introduction');
    if(width>=1280) {
      assert(yuki.bottom<950,'desktop first screen contains Ask Yuki');
      const gap=badge.x-title.right;
      assert(gap<=33&&gap>=23,'controlled column gap');
      assert(Math.abs(title.width/(title.width+badge.width)-.59)<.01,'59/41 hero columns');
    }
    const photo=await rect(page.locator('[data-static-badge] > div').last());
    const controls=await rect(page.locator('[data-hanging-badge] figcaption'));
    assert(controls.y>=photo.bottom-1,'static badge and controls do not overlap');
    assert(controls.y-photo.bottom<45,'controls grouped close to badge');
    assert(await page.locator('[data-yuki-question]').isVisible(),'question input present');
    const cta=page.locator('[data-yuki-text]').getByRole('button',{name:m.hero.talk,exact:true});
    const cb=await rect(cta);
    assert(yuki.right-cb.right>=19,'CTA right padding');
    const buttonStyles=await page.locator('#home .tactile').evaluateAll(els=>els.map(el=>{const s=getComputedStyle(el);return {height:el.getBoundingClientRect().height,border:s.borderTopWidth,radius:s.borderRadius,shadow:s.boxShadow};}));
    assert(buttonStyles.every(s=>Math.abs(s.height-buttonStyles[0].height)<1&&s.border==='1px'&&s.radius===buttonStyles[0].radius&&s.shadow===buttonStyles[0].shadow),'shared tactile dimensions and surfaces');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    // Audit visible elements crossing the top edge, excluding full page wrappers.
    const topArtifacts=await page.evaluate(()=>[...document.querySelectorAll('body *')].flatMap(el=>{
      const r=el.getBoundingClientRect(),s=getComputedStyle(el);
      return r.top<0&&r.bottom>0&&r.height<150&&r.width<innerWidth*.8&&s.visibility!=='hidden'&&s.display!=='none'&&s.backgroundColor!=='rgba(0, 0, 0, 0)' ? [{tag:el.tagName,className:String(el.className),rect:{top:r.top,bottom:r.bottom}}]:[];
    }));
    assert.deepEqual(topArtifacts,[],'no clipped top-edge rectangle');
    await page.screenshot({path:`artifacts/homepage-layout/${locale}-${width}.png`});
    await cta.click();await page.getByRole('heading',{name:m.askChris.title,exact:true}).waitFor();await page.keyboard.press('Escape');
    await page.getByRole('dialog').waitFor({state:'hidden'});
    assert.deepEqual(errors,[]);
    results.push({locale,width,navbar,hero,yuki,badge,controlsGap:controls.y-photo.bottom,topArtifacts,errors});
    console.log('PASS',locale,width);
    await context.close();
  }
  await writeFile('artifacts/homepage-layout/results.json',JSON.stringify(results,null,2));
} finally {await browser.close();}
