import { request } from '@playwright/test';
import { readFile, writeFile } from 'node:fs/promises';
const source = await readFile('src/data/projects.ts','utf8') + await readFile('src/config/portfolio.ts','utf8');
const urls = [...new Set([...source.matchAll(/https:\/\/[^'"\s]+/g)].map(match=>match[0]))];
urls.push('http://localhost:3000/profile/profile.webp');
const context=await request.newContext();
try {
  const results=await Promise.all(urls.map(async url=>{try{const response=await context.get(url,{timeout:25000});return {url,status:response.status(),finalUrl:response.url()};}catch(error){return {url,error:String(error)};}}));
  await writeFile('artifacts/portfolio/phase4-links.json',JSON.stringify(results,null,2));
  console.log(JSON.stringify(results,null,2));
}finally{await context.dispose();}
