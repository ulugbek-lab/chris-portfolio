// Opt-in only. Uses a synthetic microphone WAV; never records the visitor.
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
if (process.env.ASK_CHRIS_RUN_LIVE_TEST !== 'true') throw new Error('Set ASK_CHRIS_RUN_LIVE_TEST=true only after confirming Free Tier and disabled paid billing.');
const wav = process.env.ASK_CHRIS_TEST_WAV;
if (!wav) throw new Error('Provide ASK_CHRIS_TEST_WAV: a mono 16-bit WAV with English and Korean spoken questions and silence between them.');
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', `--use-file-for-fake-audio-capture=${wav}`, '--autoplay-policy=no-user-gesture-required'] });
let page;
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  await context.addInitScript(() => {
    window.__voiceCheck = { microphoneRequests: 0, inputs: 0, outputs: 0, started: 0, interruption: false, userEn: false, userKo: false, assistantEn: false, assistantKo: false, tools: false };
    window.__tracks = []; window.__contexts = [];
    const originalGet = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = async (...args) => { window.__voiceCheck.microphoneRequests++; const s = await originalGet(...args); window.__tracks.push(...s.getTracks()); return s; };
    const NativeContext = window.AudioContext;
    window.AudioContext = class extends NativeContext { constructor(...args) { super(...args); window.__contexts.push(this); } createBufferSource() { const s = super.createBufferSource(); const start = s.start.bind(s); s.start = (...args) => { window.__voiceCheck.started++; return start(...args); }; return s; } };
    const NativeSocket = window.WebSocket;
    window.WebSocket = class extends NativeSocket {
      constructor(...args) {
        super(...args);
        this.addEventListener('close', event => { window.__voiceCheck.closeCode = event.code; window.__voiceCheck.closeReason = event.reason; });
        this.addEventListener('message', event => {
          if (!String(args[0]).includes('generativelanguage.googleapis.com')) return;
          const parse = async () => {
            const raw = typeof event.data === 'string' ? event.data : await event.data.text();
            const msg = JSON.parse(raw), c = msg.serverContent, check = window.__voiceCheck;
            if (c?.interrupted) check.interruption = true;
            if (msg.toolCall?.functionCalls?.length) check.tools = true;
            const input = c?.inputTranscription?.text || '', output = c?.outputTranscription?.text || '';
            if (/[A-Za-z]/.test(input)) check.userEn = true;
            if (/[가-힣]/.test(input)) check.userKo = true;
            if (/[A-Za-z]/.test(output)) check.assistantEn = true;
            if (/[가-힣]/.test(output)) check.assistantKo = true;
            for (const p of c?.modelTurn?.parts || []) if (p.inlineData?.data) check.outputs++;
          };
          void parse();
        });
      }
      send(raw) { const msg = JSON.parse(raw); if (msg.realtimeInput?.audio || msg.realtimeInput?.mediaChunks) window.__voiceCheck.inputs++; return super.send(raw); }
    };
  });
  page = await context.newPage();
  await page.goto(process.env.PORTFOLIO_PREVIEW_URL || 'http://localhost:3100/en');
  await page.locator('#home').getByRole('button', { name: 'Talk to Ask Chris AI', exact: true }).first().click();
  assert.equal(await page.evaluate(() => window.__voiceCheck.microphoneRequests), 0);
  await page.getByRole('button', { name: 'Start Conversation', exact: true }).click();
  await page.waitForFunction(() => window.__voiceCheck.outputs > 0 || document.querySelector('[role=dialog] [role=alert]'), null, { timeout: 35000 });
  const alert = page.getByRole('dialog').getByRole('alert');
  if (await alert.count()) { console.log(JSON.stringify(await page.evaluate(() => ({code: window.__voiceCheck.closeCode, reason: window.__voiceCheck.closeReason})))); }
  if (await alert.count()) throw new Error(`Live session failed: ${await alert.textContent()}`);
  console.log('Real Gemini connection established; waiting for synthetic English/Korean input and responses.');
  await page.waitForFunction(() => window.__voiceCheck.userEn && window.__voiceCheck.userKo && window.__voiceCheck.assistantKo, null, { timeout: 85000 });
  await page.getByRole('button', { name: 'Mute microphone', exact: true }).click();
  assert(await page.evaluate(() => window.__tracks.every(t => !t.enabled)));
  await page.getByRole('button', { name: 'Unmute microphone', exact: true }).click();
  assert(await page.evaluate(() => window.__tracks.every(t => t.enabled)));
  await page.getByRole('button', { name: 'End Conversation', exact: true }).click();
  await page.waitForFunction(() => window.__tracks.every(t => t.readyState === 'ended') && window.__contexts.every(c => c.state === 'closed'));
  const result = await page.evaluate(() => { const r = window.__voiceCheck; return { ...r, tracksEnded: window.__tracks.every(t => t.readyState === 'ended'), contextsClosed: window.__contexts.every(c => c.state === 'closed') }; });
  assert(result.inputs > 0 && result.outputs > 0 && result.started > 0);
  await writeFile('artifacts/ask-chris/live-results.json', JSON.stringify({ kind: 'Real Gemini; synthetic microphone; no conversation content saved', ...result, muteUnmute: true }, null, 2));
  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  if (page) {
    const evidence = await page.evaluate(() => {
      const { closeReason, ...counts } = window.__voiceCheck || {};
      return { ...counts, providerCloseReasonPresent: Boolean(closeReason) };
    }).catch(() => ({}));
    console.log(JSON.stringify({ partialLiveEvidence: evidence }));
  }
  throw error;
} finally {
  if (page) { const end = page.getByRole('button', { name: 'End Conversation', exact: true }); if (await end.count()) await end.click().catch(() => {}); }
  await browser.close();
}
