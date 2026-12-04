// Actual Google SDK HTTP serialization against a local stand-in; no Google calls.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { resolve, dirname } from 'node:path';
import ts from 'typescript';
const require = createRequire(import.meta.url);
const sdk = require('@google/genai');
const requests = [];
let upstreamStatus = 200;
const upstream = createServer(async (req, res) => {
  let body = ''; for await (const part of req) body += part;
  requests.push({ url: req.url, body: JSON.parse(body), key: req.headers['x-goog-api-key'] });
  res.writeHead(upstreamStatus, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(upstreamStatus === 200 ? { name: 'auth_tokens/TEST_ONLY' } : { error: { code: upstreamStatus, status: upstreamStatus === 429 ? 'RESOURCE_EXHAUSTED' : 'PERMISSION_DENIED', message: 'sensitive upstream detail' } }));
});
await new Promise(r => upstream.listen(0, '127.0.0.1', r));
const baseUrl = `http://127.0.0.1:${upstream.address().port}`;
function loadRoute() {
  const cache = new Map();
  function load(filename) {
    filename = resolve(filename);
    if (cache.has(filename)) return cache.get(filename).exports;
    const loaded = { exports: {} }; cache.set(filename, loaded);
    const source = readFileSync(filename, 'utf8');
    const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText;
    const localRequire = id => {
      if (id === '@google/genai') return { ...sdk, GoogleGenAI: class extends sdk.GoogleGenAI { constructor(options) { super({ ...options, httpOptions: { ...options.httpOptions, baseUrl } }); } } };
      if (id.startsWith('@/') || id.startsWith('.')) {
        const path = id.startsWith('@/') ? resolve('src', id.slice(2)) : resolve(dirname(filename), id);
        return id.endsWith('.json') ? JSON.parse(readFileSync(path, 'utf8')) : load(`${path}.ts`);
      }
      return require(id);
    };
    new Function('require', 'module', 'exports', code)(localRequire, loaded, loaded.exports);
    return loaded.exports;
  }
  return load('src/app/api/ask-chris/token/route.ts').POST;
}
const original = { ...process.env };
const request = (body = { locale: 'en' }, origin = 'http://localhost:3100') => new Request('http://localhost:3100/api/ask-chris/token', { method: 'POST', headers: { origin, 'Content-Type': 'application/json' }, body: typeof body === 'string' ? body : JSON.stringify(body) });
const passed = [];
try {
  process.env.NODE_ENV = 'development'; process.env.GEMINI_API_KEY = 'TEST_SECRET_NEVER_REAL';
  delete process.env.ASK_CHRIS_ENABLED; delete process.env.GEMINI_FREE_TIER_CONFIRMED;
  let route = loadRoute();
  assert.equal((await route(request())).status, 503); assert.equal(requests.length, 0); passed.push('disabled by default; no upstream call');
  process.env.ASK_CHRIS_ENABLED = 'true'; process.env.GEMINI_FREE_TIER_CONFIRMED = 'true';
  assert.equal((await route(request({}, 'https://attacker.example'))).status, 403);
  assert.equal((await route(request({ locale: 'xx' }))).status, 400);
  assert.equal((await route(request('x'.repeat(4097)))).status, 400); passed.push('origin, locale and streamed body limits');
  process.env.GEMINI_LIVE_MODEL = 'paid-model'; assert.equal((await route(request())).status, 503); delete process.env.GEMINI_LIVE_MODEL; passed.push('unapproved model denied');
  const response = await route(request()); const data = await response.json();
  assert.equal(response.status, 200); assert.match(response.headers.get('cache-control'), /no-store/);
  assert.equal(data.token, 'auth_tokens/TEST_ONLY'); assert(!JSON.stringify(data).includes(process.env.GEMINI_API_KEY));
  const sent = requests.at(-1); assert.match(sent.url, /auth_tokens/); assert.equal(sent.key, process.env.GEMINI_API_KEY);
  assert.equal(sent.body.uses, 1); assert.equal(sent.body.bidiGenerateContentSetup.model, 'models/gemini-2.5-flash-native-audio-preview-12-2025');
  assert.match(JSON.stringify(sent.body), /SafeTruckAI/); assert.match(JSON.stringify(sent.body), /show_portfolio_link/);
  assert(Date.parse(sent.body.expireTime) - Date.now() <= 180000);
  assert(Date.parse(sent.body.newSessionExpireTime) - Date.now() <= 30000);
  assert.equal((await route(request())).status, 429); assert.equal(requests.length, 1); passed.push('single-use constrained token, private response, 180s expiry, concurrency lease');
  for (const status of [429, 403, 500]) {
    upstreamStatus = status; route = loadRoute(); const before = requests.length;
    const result = await route(request({ locale: 'ko' })); const body = await result.json();
    assert.equal(result.status, status === 429 ? 429 : 503);
    assert.equal(body.code, status === 429 ? 'QUOTA_EXHAUSTED' : status === 403 ? 'CREDENTIALS' : 'UNAVAILABLE');
    assert(!JSON.stringify(body).includes('sensitive')); assert.equal(requests.length, before + 1, 'SDK must not retry');
  }
  passed.push('actual SDK HTTP 429/403/500 handling, sanitized errors, no retries');
  process.env.NODE_ENV = 'production'; process.env.ASK_CHRIS_ORIGIN = 'http://localhost:3100'; delete process.env.VERCEL;
  assert.equal((await loadRoute()(request())).status, 503); passed.push('production fails closed without shared guard and challenge');
  console.log(JSON.stringify({ kind: 'local HTTP stand-in; not a live Gemini test', passed }, null, 2));
} finally {
  for (const key of Object.keys(process.env)) if (!(key in original)) delete process.env[key];
  Object.assign(process.env, original); upstream.close();
}
