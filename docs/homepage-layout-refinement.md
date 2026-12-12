# Homepage alignment and composition refinement

## Layout changes

- Added a shared homepage shell using `--page-content-width: 1200px` and a responsive 20–32 px gutter. The navbar pill, hero, and Yuki outer edges now align. Other sections retain their existing containers.
- Rebalanced the desktop hero to 55% text / 45% badge with a 32 px gap, reduced to 24 px on tablet. The badge remains centred within its column. Text, colors, headline, and portrait are unchanged.
- Reduced desktop hero top padding from 142 to 112 px and the hero-to-Yuki gap from 48 to 24 px. The Yuki bar finishes around y=757 in the 1440 × 900 screenshot, keeping the first screen cohesive.
- Reduced the badge stage height from 520 to 480 px on desktop and to 440 px on tablet/mobile. Controls now sit about 10–32 px below the static badge instead of appearing detached. The scene itself, physics, assets, gestures, and sensitivity were not edited.
- Grouped Yuki's waveform/title/description together and shortcuts/CTA together. Tablet reflows shortcuts beneath the introduction; mobile stacks the groups. The CTA retains at least 20 px of right-side breathing room.
- Hero buttons and Yuki CTA use the shared tactile primitive directly. Resume uses the same corner, border, elevation, and press language in a compact 44 px control. Small navigation and badge controls remain restrained.
- Removed superseded homepage CSS overrides and empty navbar width rules to make the layout easier to maintain.

## Unexpected top rectangle

The reported small brown/dark rectangle could not be reproduced locally. Initial-page screenshots and a DOM check for visible, clipped elements crossing the top edge found none in either locale at all four widths. No legitimate feature was removed speculatively.

## Verification

- `npm run lint`: passed.
- `npx tsc --noEmit`: passed after the production build regenerated its type output. An earlier attempt encountered duplicate generated `.next/types/* 2.ts` files; no source types or TypeScript settings were changed.
- `npm run build -- --webpack`: passed.
- English/Korean at 1440, 1280, 768, and 390 px: shared edges and equal margins, 55/45 desktop columns, first-screen Yuki visibility, closer badge controls, waveform containment, CTA padding, no horizontal overflow or page errors, and modal opening/closing.
- Desktop and Korean mobile screenshots visually reviewed. Screenshots and measurements: `artifacts/homepage-layout/`.
- Yuki's existing modal regression suite passed both languages at 1440 and 390 px, including microphone permission denial, mocked service failure cleanup, no automatic microphone capture, and reduced motion.
- Actual badge dragging/flipping passed at 1280 px in both languages. The production badge regression suite passed English/Korean at 1440, 768, and 390 px, including canvas drag, settling, keyboard nudges, touch drag, normal touch scrolling, Yuki topic shortcuts, modal opening, and language switching. Reduced-motion, no-WebGL, and context-loss fallbacks also passed.
- No live voice session was performed.

File hashes confirmed that badge physics, badge assets, Yuki voice logic/persona/configuration, API/security code, portfolio content, project data/links, downloads, and other portfolio section styles are unchanged during this task. All prior local changes were preserved. No PostHog was added. Nothing was pushed or deployed.

## Files modified in this task

- `src/app/globals.css`
- `src/components/hero.tsx`
- `src/components/homepage.module.css`
- `src/components/hero-ai-card.tsx`
- `src/components/navbar.module.css`
- `src/components/badge/hanging-badge.module.css`
- `scripts/check-refinements.mjs` (updated old width/DOM assertions for the intentional new layout)
- `scripts/check-homepage-layout.mjs` (new)
- This report.
