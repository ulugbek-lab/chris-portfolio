# Phase 13 — Approved homepage implementation

## Design

Reference: the owner-provided `a_sleek_dark_themed_developer_portfolio_homepage_r.png` mockup.

The Hero now follows its two-column desktop composition: a compact identity block and two-line headline on the left, and one rounded portrait/AI card on the right. Only “with AI.” is highlighted in the English headline. The existing real photograph is served through the existing Next.js Image wrapper; the image file and face are unchanged. The design includes the restrained violet waveform, shared card framing, pill actions, topic chips, subtle ambient lighting and lower wave from the reference. The existing navbar is preserved.

Tablet stacks the introduction above the shared card, with portrait and AI side by side. Mobile stacks both portions inside that same outer card. Existing global colors and the rest of the page are preserved; the requested navy background is scoped to the Hero.

The redundant floating assistant launcher is hidden while the Hero is visible to prevent it covering the new controls, and returns below the Hero. An opened assistant retains its existing controls.

## Files

Created:

- `src/components/hero-ai-card.tsx`: shared portrait/AI presentation card, decorative waveform and topic launchers.
- `src/components/ask-chris/launcher.tsx`: shared open/topic presentation state and focus return. No Gemini/session state.
- `scripts/check-phase13.mjs`: six locale/viewport browser checks and screenshots.

Modified:

- `src/components/hero.tsx`: exact new headline, concise description, primary actions and verified social links.
- `src/components/homepage.module.css`: responsive Hero design replacing the accumulated old Hero styles.
- `src/app/[locale]/page.tsx`: provider around the existing page and single assistant instance.
- `src/components/ask-chris/assistant.tsx`: shared launcher, suggested-question display and floating-launcher visibility.
- `src/components/ask-chris/assistant.module.css`: styling for the optional suggested question.
- `messages/en.json`, `messages/ko.json`: matching new Hero and suggested-question translations.
- `scripts/check-ask-chris-ui.mjs`, `scripts/check-ask-chris-live.mjs`: select the new Hero launcher in existing checks. The live test was not rerun for this visual task.

## Assistant behavior

Both Talk buttons and all three topic chips call the same `openAssistant` function. One `AskChrisAssistant` remains mounted and continues to own the sole `PortfolioVoice` instance. The chips select a localized suggested question shown in the existing dialog; they do not submit it, request a token or access the microphone. Escape/close restores focus to the button that opened the assistant.

The Hero waveform is decorative, hidden from assistive technology and never labeled as listening. Actual listening/speaking state remains in the existing assistant. Motion entrances, hover responses and waveform animation respect reduced motion.

## Protected functionality

Checksums confirm these files are unchanged from the start of Phase 13:

- Gemini audio/session implementation, model config, token route and rate-limit/Turnstile/Redis guard.
- Document URL configuration, navbar, Contact section, project data and professional profile/experience data.

The old Hero download buttons were removed as requested. Resume remains in the navbar (the mobile menu at phone size); Resume and Portfolio remain in Contact.

## Validation

All five commands below passed. No remaining visual or browser-test failures were observed.

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build -- --webpack`
- `node scripts/check-phase13.mjs`
- `node scripts/check-ask-chris-ui.mjs`

Browser coverage: English/Korean at 1440, 768 and 390 pixels; exact headline; loaded real portrait; shared assistant/dialog; both Talk actions; three functional localized suggestions; focus return; zero microphone requests and zero Gemini WebSockets from all launch actions; resume download byte match; Contact document links; sticky navigation; floating launcher after leaving the Hero; language switching; no horizontal overflow; no browser console/hydration errors; reduced-motion waveform behavior.

A separate normal-motion browser check verified animated waveform and card hover elevation without console/hydration errors. A server/browser floating-point style difference in the decorative waveform was fixed by using rounded deterministic values.

Existing assistant UI checks cover permission denial, unavailable/quota/credential messages, microphone cleanup, open/close and reduced motion through the new Hero launcher. No real Gemini calls were made for Phase 13, and the previously reported mid-sentence voice issue remains outside this visual task.

## Screenshots and evidence

All paths below are relative to the repository root and ignored by Git:

| Locale | Desktop | Tablet | Mobile |
| --- | --- | --- | --- |
| English | `artifacts/phase13/en-1440.png` | `artifacts/phase13/en-768-hero.png` | `artifacts/phase13/en-390-hero.png` |
| Korean | `artifacts/phase13/ko-1440.png` | `artifacts/phase13/ko-768-hero.png` | `artifacts/phase13/ko-390-hero.png` |

`artifacts/phase13/results.json` contains the six check results. Normal-motion capture: `artifacts/phase13/en-1440-motion.png`. Mobile/tablet Hero captures include the entire vertically stacked composition.
