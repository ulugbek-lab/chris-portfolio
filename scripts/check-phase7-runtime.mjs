import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',headless:true});
try {
 for(const reducedMotion of ['no-preference','reduce']){
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion});
  await page.goto('http://localhost:3100',{waitUntil:'networkidle'});
  const numbers=page.locator('[data-stat-number]');
  const initial=await numbers.allTextContents();
  assert.deepEqual(initial,reducedMotion==='reduce'?['3','12','30','4']:['0','0','0','0']);
  await page.locator('[data-statistic]').first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(550);
  const intermediate=await numbers.allTextContents();
  const suffixes=await page.locator('[data-stat-number] + span').allTextContents();
  assert.deepEqual(suffixes,['+','+','+','']);
  await page.waitForTimeout(1400);
  assert.deepEqual(await numbers.allTextContents(),['3','12','30','4']);
  if(reducedMotion==='no-preference')assert(intermediate.some((n,i)=>Number(n)>0&&Number(n)<[3,12,30,4][i]));
  console.log(JSON.stringify({reducedMotion,initial,intermediate,final:await numbers.allTextContents(),suffixes}));
  await page.close();
 }
} finally {await browser.close();}
