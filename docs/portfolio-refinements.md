# Layout, palette, and badge refinements

Implemented on the current redesign; no content or application rebuild.

## Changes

- Yuki's previous full-width bar occupied 1,200 px, while its fixed waveform bars needed more space than their assigned column. It now has a centered 1,080 px maximum, equal side margins, a 136 px waveform column, and bars sized to stay within it. Existing tablet and mobile reflow, shortcuts, title, description, waveform, and voice CTA remain.
- Main background is `#171421`, card surface `#211B2D`, and elevated surface `#292239`. Cards, navbar, mobile menu, technology strip, Yuki modal/launcher, and badge controls share the palette. Cream and purple actions, white text, and badge glow remain.
- Dark button outlines and compact hard shadows are more legible against the lighter background. Hover, press, keyboard focus, and reduced-motion treatment remain consistent.
- Badge dragging uses a stiffer, damped grab-point spring rather than a pointer speed multiplier or position teleport. The yaw spring responds faster for flips and dragging. Reduced rigid-body drag lets it feel lighter. A grab begins at its current angle, preventing a mid-motion grab from resetting its target angle.
- Dynamic suspension bodies finish settling under gravity instead of sleeping slightly off centre. The existing viewport pause and reduced-motion/static fallbacks remain.

## Validation

- `npm run lint`: passed.
- `npx tsc --noEmit`: passed.
- `npm run build -- --webpack`: passed.
- English and Korean at 1440, 1280, 768, and 390 px: balanced Yuki margins, waveform containment, no horizontal overflow, actual pointer drags, flips, modal opening/closing, and no page runtime errors.
- Measured near-complete half-turns: median 486 ms across eight headless cases. Individual measurements ranged from 326–576 ms; browser scheduling and 150 ms diagnostic sampling affect wall-clock timing. This is a spring response, not a fixed-duration animation.
- Desktop and mobile screenshots reviewed in `artifacts/refinements/` (ignored by Git).
- Existing Yuki UI suite passed English/Korean desktop/mobile, microphone denial and failed-session cleanup, no automatic microphone capture, and reduced motion.
- Existing badge regression suite passed English/Korean at 1440, 768, and 390 px: dragging, flip controls, keyboard nudges, settling, touch drag, normal touch scrolling, topic shortcuts, language switching, and layout shift. Reduced-motion, no-WebGL, and context-loss fallbacks also passed. Results are recorded in `artifacts/phase17/`.

Hashes were compared before and after refinement: voice transport, capture/playback, persona, voice settings, API route, guard/security code, bilingual content, project data/links, documents, and badge assets are unchanged. No credentials or environment variables were modified. No PostHog was added. Nothing was pushed or deployed.

## Files changed in this refinement

- `src/app/globals.css`
- `src/components/homepage.module.css`
- `src/components/editorial.module.css`
- `src/components/projects.module.css`
- `src/components/navbar.module.css`
- `src/components/technology-marquee.module.css`
- `src/components/ask-chris/assistant.module.css`
- `src/components/badge/hanging-badge.module.css`
- `src/components/badge/badge-scene.tsx`
- `scripts/check-refinements.mjs`
- This report.

All prior local changes were preserved.
