# Ask Chris AI

Floating bilingual Gemini Live portfolio assistant. Existing sections and document configuration are preserved.

## Files and architecture

- `src/components/ask-chris/assistant.tsx` and `assistant.module.css`: floating button, nonmodal keyboard-accessible dialog, connection states, waveform, controls, in-memory transcript, verified links.
- `src/components/ask-chris/challenge.tsx`: Cloudflare Turnstile, loaded only when the panel is opened and a site key is configured.
- `src/lib/ask-chris/voice.ts`: official `@google/genai` browser Live session, PCM playback, interrupt handling, microphone mute, cleanup and deadline.
- `public/audio/ask-chris-capture.js`: AudioWorklet captures mono audio, resamples to 16 kHz, emits signed 16-bit little-endian PCM. Output is PCM at 24 kHz. No recording files.
- `src/lib/ask-chris/{knowledge,navigation,config,guard}.ts`: curated public grounding, navigation allowlist, locked session configuration, server-side safeguards.
- `POST /api/ask-chris/token`: Node.js route issues a single-use ephemeral credential. No key is delivered to the browser.
- `messages/{en,ko}.json`: interface strings in the existing localization system. Spoken language follows the visitor’s speech independently of UI locale.

The knowledge projection reuses `src/config/portfolio.ts`, `src/data/projects.ts`, and `src/config/documents.ts`. It includes verified work responsibilities and dates, education, project descriptions and technical stacks, public email and GitHub. It omits unverified headline metrics, private configuration, phone and Kakao ID. Resume and portfolio links reuse actual configured PDF URLs. Navigation function calls accept allowlisted IDs and render clickable links; they never execute model-generated code or automatically redirect the visitor.

## Model and cost policy

Selected server-side model: `gemini-2.5-flash-native-audio-preview-12-2025`.

Checked on December 4, 2026:

- [Google pricing](https://aistudio.google.com/docs/pricing#gemini-2.5-flash-native-audio): Free Tier input/output are free of charge; Paid Tier pricing is separate.
- [Model page](https://aistudio.google.com/docs/models/gemini-2.5-flash-native-audio-preview-12-2025): Live API, function calling and audio support.
- A metadata-only request with the local project key returned HTTP 200 and `bidiGenerateContent` support. This establishes model visibility, not quota availability or billing tier.
- The owner explicitly confirmed the project uses Free Tier with paid billing disabled before live testing was attempted.

The Gemini API key/metadata does **not** prove the project's billing state. Use a dedicated project with no paid billing attached. Application limits cannot guarantee zero cost on a paid project. Never attach billing to bypass exhausted free quota. No paid model fallback exists. `GEMINI_LIVE_MODEL` is configurable but currently allowlisted to the verified model; another model requires deliberate code review and a fresh free-tier check.

The route requires explicit enablement and a free-tier confirmation flag. Google SDK retries are disabled (`attempts: 1`); no reconnect, resumption or automatic token retry. Each token permits one session, allows connection for 30 seconds and rejects messages after 180 seconds from issuance. The browser closes at the same absolute deadline. Provider-side expiry rejects further input; it is not a billing budget or a guarantee about already generated output.

## Local environment

Keep these values in `.env.local`, never in a `NEXT_PUBLIC_` variable:

```dotenv
GEMINI_API_KEY=<private key>
GEMINI_LIVE_MODEL=gemini-2.5-flash-native-audio-preview-12-2025
ASK_CHRIS_ENABLED=true
GEMINI_FREE_TIER_CONFIRMED=true
```

Set the confirmation flag only after verifying the AI Studio project’s Free Tier and disabled paid billing. The local environment was opted in after owner confirmation. Default behavior with flags or credentials absent is a graceful unavailable message. No billing or external infrastructure is provisioned by this feature.

Development uses a process-local limiter: one global reservation for 210 seconds, three token attempts per hour, twenty per 24-hour window. Reservations remain after an early end or upstream failure, deliberately preventing early-release abuse. Development counters reset on process restart and are not suitable for public deployment.

## Vercel deployment

Public issuance fails closed unless **all** production guards are configured. `ASK_CHRIS_ORIGIN` must be the exact HTTPS origin (no trailing slash). Preview deployments should remain disabled unless given separate guarded configuration and quotas.

1. Use a dedicated Google project confirmed as Free Tier with paid billing disabled. Restrict the private API key to the appropriate Gemini API where supported. Add the four server-only variables above to Vercel; keep `ASK_CHRIS_ENABLED=false` during setup.
2. Configure an existing Upstash-compatible Redis REST instance with `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. No Redis service or paid plan is automatically created. Check that the chosen account is on an appropriate free plan without paid overages.
3. Set `ASK_CHRIS_RATE_SECRET` to a strong random secret, and `ASK_CHRIS_ORIGIN=https://your-domain.example`. Vercel supplies `VERCEL=1` and its trusted `x-vercel-forwarded-for` header. Other hosting platforms deliberately fail closed; they require a reviewed trusted-IP adapter.
4. Configure a Turnstile widget restricted to the deployed hostname. Set server-only `TURNSTILE_SECRET_KEY` and public `NEXT_PUBLIC_TURNSTILE_SITE_KEY`. The latter is intentionally public and must be available at build time. Verification checks success, hostname and `ask-chris` action. Turnstile redemption has eventual-consistency limits; the Redis lease additionally bounds concurrent issuance. A new challenge is required for a new conversation.
5. Deploy with `ASK_CHRIS_ENABLED=false`, check existing navigation and PDFs, then set it to `true` and redeploy. This is manual enablement after review, not an automated publication step.
6. Check one conversation from the production domain, mute/unmute, end and confirm the browser releases the microphone. Test both languages. To disable immediately, set `ASK_CHRIS_ENABLED=false` and redeploy. Previously issued credentials remain valid only to their short expiry.

Redis uses a single atomic Lua reservation: one global slot for 210 seconds, at most three attempts per visitor IP per rolling hourly window, and twenty total per 24-hour window. Only HMAC-hashed IP keys and expiring counters are stored; no transcript/audio. Counters start their windows on first accepted request. The slot covers setup and the whole token lifetime. Rate checks fail closed on Redis/network errors. The configured service may be much more restrictive than Google's quota by design.

Anonymous access still has residual risks: shared NATs can block legitimate visitors; distributed bots can consume the daily allowance or occupy the global slot; IPs can change; challenges do not prove identity. Same-origin checks prevent browser cross-site issuance, but are not authentication against custom clients. Apply Vercel Firewall request limits to `/api/ask-chris/token` as additional defense, especially before challenge verification. For stronger guarantees, use authenticated access or a server-mediated streaming service. A browser timer alone is not a security boundary.

## Privacy and accessibility

Opening the panel does not request a microphone. Start Conversation explicitly requests access; the privacy notice appears beforehand. Audio streams directly to Google using an ephemeral credential. Transcripts are optional, in memory, limited in length and cleared on close/new conversation. Neither audio nor conversation content is saved to a database, localStorage or logs. Free-tier data may be used by Google to improve products; the panel discloses this. Third-party Google and Turnstile processing is subject to their respective policies.

Close, End, page navigation, hidden tabs, permission failure, track loss, disconnect and error stop tracks, close contexts, stop queued playback, clear timers and close the Live session. Pending permission requests cannot be dismissed programmatically, but late streams are immediately stopped. Reduced motion removes waveform animation/transitions. The floating panel is nonmodal so visitors can still reach the portfolio; Escape closes it and returns focus to its trigger.

## Verification commands

```sh
npm run lint
npx tsc --noEmit
npm run build -- --webpack
node scripts/check-ask-chris-api.mjs
node scripts/check-ask-chris-ui.mjs
```

API checks use the real Google SDK against a local HTTP stand-in: disabled default, origin/body/locale validation, model allowlist, single-use model/context constraints, expiry, lease enforcement, 403/429/500 sanitization and no retries, and production failure when guards are absent. This is not live-service evidence. The Postman CLI was unavailable; no Postman workspace was created. Orbit discovery confirmed the endpoint but had sparse schemas; official Google documentation and SDK types supply field details. The committed OpenAPI file records this application's contract.

UI checks cover English/Korean at 1440/390 pixels, open/close and Escape, no automatic microphone, real browser microphone lifecycle with fake input, unavailable/quota/credential errors, denied permissions, reduced motion and existing section IDs. Screenshots/results are in ignored `artifacts/ask-chris/`.

Opt-in live verification (uses free quota; no automatic retries):

```sh
ASK_CHRIS_RUN_LIVE_TEST=true ASK_CHRIS_TEST_WAV=/absolute/path/to/synthetic-bilingual.wav node scripts/check-ask-chris-live.mjs
```

Provide a mono 16-bit WAV with silence for the initial greeting, an English question, a pause for its answer, and a Korean question. Chrome uses that file as a simulated microphone. The script checks actual Google WebSocket audio input/output, speech recognition in both languages, Korean output, scheduled playback, mute/unmute and ended tracks/closed contexts. It stores boolean/count evidence, never full transcripts or tokens. Human acoustic listening, production Turnstile/Redis behavior and real-device microphone variability still require manual verification.

See `artifacts/ask-chris/live-results.json` when the live check succeeds; absence means do not claim a live voice pass. Live quota failure is a valid graceful failure, not a passing conversation.

## Completed local results (December 4, 2026)

- `npm run lint`, `npx tsc --noEmit`, and `npm run build -- --webpack`: passed. Cache Components uses its default Node.js runtime; the POST handler has no unsupported runtime/dynamic segment exports.
- Local HTTP API contract/failure checks: passed. English/Korean desktop/mobile UI and permission/cleanup checks: passed.
- Existing navigation and PDF-download regression script: passed all six English/Korean viewport checks (1440, 768 and 390 pixels).
- Permanent API key scan: absent from all 38 production client assets.
- Real Gemini Live session with a synthetic bilingual microphone: passed. 446 input audio frames, 671 received/scheduled output audio chunks, recognized English and Korean input, English and Korean output, provider interruption and function-call events, mute/unmute, ended microphone tracks and closed audio contexts. No conversation text, tokens or audio were saved in the results artifact.
- Actual physical microphone quality and human listening were not verified by automation. Production Redis/Turnstile credentials are not configured or live-tested; public issuance remains disabled without them.
- The existing resume and portfolio PDF text was cross-checked against the reused public profile/project data. Metrics in those documents were not automatically added to the curated grounding.
- Google SDK 3.7.0 emits a legacy warning recommending v1alpha for ephemeral tokens. Current official Google documentation specifies v1beta; the real test successfully used the constrained v1beta connection. Do not switch to a permanent browser key to address SDK warnings.
