# Phase 14 — Centered Ask Chris AI modal

## Result

The previous bottom-right panel is replaced with a centered native modal dialog matching the supplied dark-violet concept: glowing circular audio mark, large heading, short subtitle, central waveform, one prominent Start action, three compact quick links, rounded border and restrained ambient glow. The page behind it is dimmed and blurred. Mobile uses the same centered composition with 16px margins and internal scrolling when necessary.

The initial view no longer displays the eyebrow, introduction paragraph, duplicated descriptions, session-limit label or default project chips. A compact privacy row names Google and states that this site stores no recordings. Expanding it shows the existing full notice, including Google's free-tier data-use information. The session limit appears during active use; transcripts and model-offered links remain available on demand. A selected Hero topic still displays its single suggested question without submitting it.

## Files changed

- `src/components/ask-chris/assistant.tsx`: native `<dialog>`, centered presentation, background isolation, explicit Tab/Shift+Tab wrapping, scroll lock, Escape/backdrop closing, three quick actions and compact progressive disclosure. One existing assistant instance remains.
- `src/components/ask-chris/assistant.module.css`: new modal/backdrop styling, responsive proportions, decorative and state-driven waveform styles, entrance/hover treatment and reduced-motion behavior.
- `messages/en.json`, `messages/ko.json`: simplified subtitle, quick-action labels, compact accurate privacy copy, Korean `대화 시작하기` CTA.
- `scripts/check-phase14.mjs`: six locale/viewport checks and screenshots.
- `scripts/check-ask-chris-ui.mjs`: updated Korean CTA selector for existing regression checks.

## Preserved behavior

All Hero, topic and floating launchers continue to use the same launcher context and assistant. Opening the dialog neither asks for a microphone nor opens a Gemini connection. Only the existing explicit Start handler requests voice access. Its implementation and session callbacks are unchanged.

Checksums confirm that the Gemini model configuration, token route, Redis/rate-limit guard, Turnstile component, voice/audio implementation, document configuration and Phase 13 Hero files are unchanged.

End, mute/unmute, status, errors, optional transcript, session cleanup, quota handling and single-session ownership remain in the existing implementation. No real Gemini conversation was started for this UI task.

Modal contents, including the unchanged Turnstile component, remain unmounted until the assistant is explicitly opened. The native modal blocks interaction with the background. Keyboard wrapping additionally keeps Tab and Shift+Tab inside the dialog. Close, Escape and backdrop click use the existing stop/dismiss flow, restore the launching control's focus and restore page scrolling. Quick navigation closes the dialog before following the anchor. The existing locale-aware DocumentLink handles Resume downloads.

## Validation

Passed:

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build -- --webpack`
- `node scripts/check-phase14.mjs`
- `node scripts/check-ask-chris-ui.mjs`

Phase 14 browser coverage: English and Korean at 1440, 768 and 390 pixels; centered surface; exactly one native modal; all launcher paths; Tab/Shift+Tab trapping; focus restoration; close, Escape and backdrop behavior; scroll lock/restoration; Projects and Contact anchors; resume download content hash; no microphone/Gemini connection on opening; explicit Start invokes the microphone and handles a mocked service failure with released tracks; no horizontal overflow; visible controls; reduced motion; no unexpected console/hydration errors. The deliberately mocked HTTP 503 is treated as an expected network-error response.

Existing assistant regression checks passed for unavailable/quota/credential messages, permission denial and microphone cleanup. Additional checks passed for normal-motion animation and visible Start/close controls on a short 390×480 screen.

## Screenshots

| Locale | Desktop | Tablet | Mobile |
| --- | --- | --- | --- |
| English | `artifacts/phase14/en-1440.png` | `artifacts/phase14/en-768.png` | `artifacts/phase14/en-390.png` |
| Korean | `artifacts/phase14/ko-1440.png` | `artifacts/phase14/ko-768.png` | `artifacts/phase14/ko-390.png` |

Results: `artifacts/phase14/results.json`. Normal-motion capture: `artifacts/phase14/en-1440-motion.png`. Artifacts are local and ignored by Git.

## Remaining limitation

The existing document configuration intentionally points both locales to the supplied `/documents/resume-ko.pdf`. The modal respects that configuration; a separate English resume has not been supplied or created. Provide a verified English PDF before changing the English mapping. This task did not modify document URLs or previously reported voice behavior.
