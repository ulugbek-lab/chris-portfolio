# AI-first homepage and Ask Yuki

## Result

The hero now uses 59% text / 41% badge columns within the existing shared container. The unchanged professional label, headline, and description lead into a 70 px Ask Yuki form, four suggested questions, an initially absent answer card, and the existing tactile View Projects / GitHub actions. Mobile stacks the same content before the real hanging badge. The old promotional bar component and its CSS were removed.

The input includes a visible label, readable text, an existing-voice microphone launcher, and an explicit send action. Enter submits; empty input is blocked. Queries are limited to 320 characters. In-flight requests cannot double-submit. Loading, load-error, no-match, close/focus-return, and keyboard behavior are implemented. The answer card allocates a fixed 232 px region immediately on submission, with an independently scrollable body, keeping asynchronous content from changing its size. It never appears on initial load. No simulated streaming or delayed fake generation is used.

## Text implementation and cost decision

The existing server configuration confirms and allowlists the Gemini Live voice model only. No separately confirmed text-model/free-tier setup was supplied or configured. This implementation uses the safe alternative explicitly allowed by the brief: **local retrieval of verified portfolio answers**.

`findPortfolioAnswer` matches project names, technologies, and supported English/Korean topics against approved portfolio data and translations. Suggested questions submit immediately. Project answers use the real project descriptions and navigation anchors; stack answers come from actual project technologies; experience answers use verified employers, localized roles/summaries, and real dates; education uses the verified Dong-A University graduation fact. Unknown questions get an honest no-match response and offer navigation/voice rather than invented details. SafeTruckAI remains workplace PPE safety; ClarityLM keeps its current name.

The helper text explicitly describes verified content search and directs open-ended conversations to the microphone. General-purpose generative text chat remains unconfigured. No text model, API endpoint, API key, billing change, server request, rate-limit bypass, or conversation storage was added. Text queries remain in browser memory and are not logged. The answer module loads on first interaction; its loading/error states reflect the real module request.

## Voice preservation

The microphone calls the existing `openAssistant()` entry point. It opens the same Yuki voice modal and requires its normal Start Conversation and security checks. Hash comparisons confirm the voice transport, microphone capture/playback/cleanup, model/persona/voice selection, ephemeral token route, guard/Redis/Turnstile configuration, and API/security code are unchanged. Existing voice UI tests passed microphone denial, simulated service failures and cleanup, no automatic capture, modal open/close, and both languages.

No live Gemini voice session was performed. Actual voice audio remains unverified.

## Badge

The existing portrait, lanyard, geometry, faces, rope/spherical joints, colliders, viewport pausing, and static fallbacks remain.

- One `0.18` z-axis torque impulse runs when the badge is at least 15% visible, once per scene mount. It creates a natural 3.0–3.2° introductory swing in the final eight measured cases, then settles under existing damping.
- No timer, repeating animation, AI request, or microphone access is involved. An instance ref prevents repeated introductions on rerenders or scroll re-entry.
- Pointer/keyboard input and flip changes cancel a not-yet-applied introduction; the nudge itself is a single physical impulse, so manual springs have no competing animation. Actual drag/flip takeover during the introduction was tested.
- Grab stiffness changed from 85 to 95 and damping from 10.8 to 11.8 for a small improvement in pointer tracking. The recently tuned swivel spring remains 24 / 4.2. Final measured near-complete flips had a 504 ms median (447–609 ms across eight headless runs, including diagnostic sampling).
- Reduced motion does not load the interactive scene or run the introductory impulse.

## Validation

- `npm run lint`: passed.
- `npx tsc --noEmit`: passed.
- `npm run build -- --webpack`: passed.
- English and Korean at 1440, 1280, 768, and 390 px: typed Enter/send answers, all four suggested questions, project facts/links, unknown-question handling, fixed answer dimensions, close/focus return, and no horizontal overflow.
- Actual lazy-module load failure tested by blocking its chunk; the accessible error state appeared without fabricated content.
- No answer card on load; no automatic microphone calls, AI/API requests, or PostHog requests during page load or text interaction. Main UI cases had no page or console errors.
- Project/GitHub navigation URLs and Resume PDF response verified; existing project data and document paths are unchanged.
- Intro, flip, drag, and settling tested at all four widths in both languages. The existing badge suite also passed keyboard nudges, touch drag, normal touch scrolling, layout-shift checks, language switching, reduced-motion, no-WebGL, and context-loss fallbacks. Desktop and Korean mobile screenshots visually reviewed.
- Final screenshot/results directories: ignored `artifacts/ai-hero/`, `artifacts/homepage-layout/`, `artifacts/phase17/`, and `artifacts/ask-chris/`.

## Files changed in this task

- `src/components/hero.tsx`, `src/components/homepage.module.css`
- `src/components/ask-chris/ask-yuki.tsx` and `ask-yuki.module.css` (new)
- `src/lib/ask-chris/text-answers.ts` (new)
- `src/components/badge/badge-scene.tsx`
- `messages/en.json`, `messages/ko.json` (new `yukiText` keys; all previous translations verified unchanged)
- `src/components/hero-ai-card.tsx` (removed)
- `scripts/check-ai-hero.mjs`, `scripts/check-ai-badge.mjs` (new)
- `scripts/check-phase17.mjs`, `scripts/check-homepage-layout.mjs`, `scripts/check-refinements.mjs`, `scripts/check-redesign.mjs` (updated assertions/launchers for the replacement UI)
- This report.

Other portfolio sections, professional facts, links, downloads, and badge assets are unchanged. Prior local changes were preserved. No dependencies or PostHog were added. No production environment variables or Git history were modified. Nothing was pushed or deployed.
