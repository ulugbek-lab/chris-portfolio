# Yuki interaction and badge physics refinement

## Waveform reuse

Extracted the existing 29-bar voice waveform into `YukiWaveform`. Its original bar silhouette, colors, voice dimensions, mobile sizing, idle animation, microphone-level scale, and speaking animation are retained. Voice callers pass the same `active`, `speaking`, `idle`, and clamped audio level values as before. The text variant uses the same bars at a compact size with restrained thinking/responding motion and a static idle state. No spinner, orb, extra microphone access, or AI request was added.

Only presentation markup/CSS changed in the voice assistant. The voice transport, model, persona, API token flow, microphone lifecycle, and all security configuration remain unchanged.

## Thinking and reveal lifecycle

- The existing answer card appears immediately with the waveform and localized thinking label.
- Complete local answers receive a 600 ms minimum thinking presentation, counted from submission. A slower answer waits only for its actual availability; there is no additional minimum wait afterward.
- The actual completed answer is revealed in word groups over 560 ms, with React text updates limited to roughly 70 ms intervals. `Intl.Segmenter` preserves word boundaries, Hangul syllables, punctuation, and Unicode characters. No invented response or reasoning trace is shown.
- The waveform becomes calmer during responding and static on completion. Verified links become available with the completed response.
- Reduced motion skips the minimum presentation and progressive reveal, shows a static loading indication while needed, and renders the available answer directly.
- The answer card now uses natural height between a minimum and a 420 px maximum, with an independently scrollable body. A hidden, inert copy of the real response reserves its text space so each reveal update does not resize the card. It is excluded from accessibility and keyboard focus.
- Screen readers receive one announcement per phase, not each partial text fragment. Partial visual text is hidden from assistive technology until complete; the full answer then remains navigable in the labelled card.

The existing answer source is still local verified portfolio lookup. There is no streaming backend here. The reveal is explicitly presentation of a complete answer, not genuine server streaming or model reasoning. No new AI backend, paid service, or billing configuration was introduced.

## Request lifecycle

New questions invalidate older results and abort their presentation timers/frames. Duplicate submissions of the same pending question are ignored; other questions and suggestion chips can replace it immediately. Errors stop thinking, show a safe localized message, and offer retry. Closing, unmounting, or hiding a cached Next.js route aborts pending presentation work and clears its presentation state. Instance-specific field/helper IDs prevent accessibility-label collisions between retained English/Korean route trees. Returning to a cached route cannot revive a cancelled thinking state. Timeout listeners and animation frames are cleaned up. An uncancellable dynamic module import may finish, but an obsolete result cannot update the UI.

## Physics changes

| Parameter | Before | After |
|---|---:|---:|
| Grab stiffness | 95 | 115 |
| Grab damping | 11.8 | 12.8 |
| Swivel stiffness | 24 | 30 |
| Swivel damping | 4.2 | 4.8 |

The grab spring is about 21% stiffer, with damping adjusted to retain smooth tracking. Pointer scaling, force cap, masses, rope/spherical joints, solver setup, geometry, textures, portrait, safety rails, and responsive sizing are unchanged. Programmatic flips now safely release an active drag target, avoiding competing orientation commands.

The one-time introductory `0.18` z-axis impulse remains unchanged. It still waits for the initial visible entrance, never loops/restarts on ordinary rerenders, yields to manual interaction, respects reduced motion, and settles naturally. The final eight measured cases showed approximately 3.1–3.5° of swing and near-complete flips in 398–547 ms, median 493 ms. These are headless wall-clock measurements including the existing 150 ms diagnostic sampling; device timing can vary.

## Validation

- `npm run lint`: passed.
- `npx tsc --noEmit`: passed after build regenerated its type output.
- `npm run build -- --webpack`: passed.
- English/Korean at 1440, 1280, 768, and 390 px: thinking waveform, real word-group progression, completed answers, no horizontal overflow/page errors, stable reveal sizing, replacement questions, and close/focus cleanup passed.
- Measured final production thinking: 600–703 ms; reveal: 546–578 ms. A deliberately delayed module response stayed in thinking and began responding around 973 ms without an additional 600 ms wait.
- Real module failure: thinking stopped, waveform returned idle, retry recovered.
- Reduced-motion tests in both languages omitted progressive reveal and animated waveform movement. Cached English/Korean navigation, return to the previous page without a stale loader, unique input labels, and repeated questions also passed.
- Existing answer tests passed all suggestions, typed questions, unknown questions, links/downloads, voice-modal opening, no automatic microphone requests, no AI/API calls, and no PostHog activity.
- Voice UI tests passed desktop/mobile in both languages, including microphone denial and failure cleanup. A separate presentation check confirmed 29 bars, level-driven scale changes, and original speaking/idle animations without starting audio.
- Badge tests passed desktop/laptop/tablet/mobile dragging, flipping, introductory swing and settling. Existing regression tests also passed keyboard nudges, touch dragging, normal touch scrolling, language switching, reduced motion, unavailable WebGL, and WebGL context loss. A separate test confirmed flip takeover during an active drag.
- Desktop thinking and Korean mobile complete screenshots visually reviewed. Results/screenshots: ignored `artifacts/yuki-interactions/`, `artifacts/ai-hero/`, `artifacts/phase17/`, and `artifacts/ask-chris/`.

## Files modified in this task

- `src/components/ask-chris/waveform.tsx` (new)
- `src/components/ask-chris/waveform.module.css` (new)
- `src/components/ask-chris/assistant.tsx`
- `src/components/ask-chris/assistant.module.css`
- `src/components/ask-chris/ask-yuki.tsx`
- `src/components/ask-chris/ask-yuki.module.css`
- `src/components/badge/badge-scene.tsx`
- `messages/en.json`, `messages/ko.json`
- `scripts/check-yuki-interactions.mjs` (new)
- `scripts/check-ai-hero.mjs` (updated content/height assertions)
- `scripts/check-homepage-layout.mjs` (instance-independent input selector)
- This report.

## Remaining limitations and safety

Text remains the disclosed verified local lookup; genuine model/server streaming is not configured and was not claimed. No live Gemini voice session was run; actual voice audio remains unverified. Hash checks confirm the text lookup, voice transport/model/persona, API/security/Redis/Turnstile code, portfolio facts/links, downloads, badge assets, and hero layout are unchanged during this task. No dependency, analytics/PostHog, environment, Git-history, or production configuration changes were made. Prior local work was preserved. Nothing was pushed or deployed.
