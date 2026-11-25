import {readFile} from 'node:fs/promises';
import ts from 'typescript';
import assert from 'node:assert/strict';
const load=async path=>{const code=ts.transpileModule(await readFile(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;const evaluatedModule={exports:{}};new Function('exports','module','process',code)(evaluatedModule.exports,evaluatedModule,process);return evaluatedModule.exports;};
const config=await load('src/config/portfolio.ts');const {documents}=await load('src/config/documents.ts');const {projects}=await load('src/data/projects.ts');
const en=JSON.parse(await readFile('messages/en.json','utf8'));const ko=JSON.parse(await readFile('messages/ko.json','utf8'));
for(const project of projects){const original=project;const text=en.projects.content[project.id];assert.equal(text.problem,original.problem);assert.equal(text.solution,original.solution);assert.deepEqual(text.details,original.details);assert(ko.projects.content[project.id].problem!==original.problem);}
for(const entry of config.background.experience){assert.deepEqual(en.experience.content[entry.id].responsibilities,entry.responsibilities);assert(ko.experience.content[entry.id].responsibilities.every(group=>group.points.length>0));}
for(const locale of ['en','ko'])for(const [type,{url}] of Object.entries(documents[locale])){if(url?.startsWith('/'))await readFile(`public${url}`);else if(url){const response=await fetch(url);assert(response.ok,`${locale} ${type}: ${response.status}`);}console.log(`${locale} ${type}: ${url??'unconfigured; disabled'}`);}
assert.equal(config.identity.fullName,'Ulugbek Toshtemirov');assert.equal(config.identity.displayName,'Chris');assert.deepEqual(config.profileStatistics.map(s=>`${s.value}${s.suffix}`),['3+','12+','30+','4']);
console.log('Original project/experience content preserved; localized counterparts complete.');
