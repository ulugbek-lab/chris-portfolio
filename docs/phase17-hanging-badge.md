# Phase 17: interactive hanging ID badge

The homepage keeps the approved copy/actions on the left and the full-width Ask Chris AI strip underneath. The right-hand portrait is now an original suspended 3D badge.

## Implementation

- `src/components/badge/hanging-badge.tsx`: client-only scene loading, visibility tracking, accessible controls, and the static two-sided fallback.
- `src/components/badge/badge-scene.tsx`: Three.js scene, React Three Fiber rendering, and Rapier suspension/interaction.
- `src/components/badge/badge-assets.ts`: original rounded card with a real attachment slot, card thickness, front/back textures, and woven strap texture.
- `src/components/badge/badge-config.ts`: homepage-only portrait asset configuration.
- `src/components/badge/hanging-badge.module.css`: local grid backdrop, responsive scene sizing, controls, shadows, and static badge.
- `src/components/hero.tsx` and `homepage.module.css`: replace the previous portrait area without changing the approved column/AI-strip structure.
- `messages/en.json` and `messages/ko.json`: badge descriptions, instructions, controls, and reverse-side professional titles.
- `package.json` and `package-lock.json`: Three.js 0.187, React Three Fiber 9.8, Rapier 2.2, and Three.js types. Drei was unnecessary for this geometry.
- `scripts/check-phase17.mjs`: repeatable real-browser checks.

The supplied `IMG_3819.JPG` was resized and compressed into `public/profile/chris-badge.webp` (768 × 1045, approximately 45 KB). Its face and natural proportions are retained. The About portrait keeps its previous image.

Three rope joints connect the fixed anchor to three lightweight suspension bodies. A spherical joint joins the last body to the card. The visible ribbon follows those bodies; the ring and clasp move with the card. The card remains dynamic during dragging: a damped spring applies force at the grabbed point while the constraints and gravity keep solving. Safety colliders limit movement. A damped swivel torque rotates the card around its vertical axis; either a horizontal drag or the Flip Badge button can reveal the reverse.

On touch devices, vertical swipes over the canvas scroll the page. Horizontal badge drags and the dedicated handle allow intentional interaction; the handle supports all directions and arrow-key impulses. The Flip button supports keyboard activation and announces the selected side.

## Performance and fallback

The heavy scene is dynamically imported only on the client, near the viewport, and only when reduced motion is off and WebGL2 is available. The scene reserves its height, caps DPR at 1.5, pauses when offscreen or the document is hidden, reuses frame vectors/buffers, and disposes its resources. It uses original generated geometry/textures without external models or HDRIs.

Reduced motion, unavailable WebGL, context loss, scene errors, and sustained unusable frame times retain a static badge with a working Flip control. The static card is also present during loading.

## Browser evidence

`artifacts/phase17/results.json` records successful English/Korean checks at 1440, 768, and 390 px. Checks exercise actual pointer dragging, changed physical position/yaw, release settling over a stable interval, lower-edge grabbing without a position jump, front/back rotation, keyboard controls, mobile CDP touch dragging, normal vertical swiping, language switching, and the existing AI modal and topic suggestions. No microphone or token requests occur automatically. No page/console errors or horizontal overflow were observed. Measured layout shift was at most 0.00116.

Three additional cases verify reduced motion, unavailable WebGL, and context-loss fallbacks. Screenshots include front, back, drag, and fallback views in the same directory.

The live reference was inspected as a visual reference; it uses canvas rendering. Its underlying solver was not verified. No reference code or assets were copied.

## Validation

The required commands pass in the project after refreshing dependencies:

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build -- --webpack`

TypeScript is run after the build so it reads a stable set of generated Next.js types. No project configuration was changed for the environment workaround. The normal Turbopack preview was restored at `http://127.0.0.1:3000/en`; a final real-browser smoke check in the original checkout confirmed the badge, physical flip, existing AI modal, zero automatic microphone access, and no overflow or runtime errors (`artifacts/phase17/checkout-smoke.json`).

## Environment and known limitations

Initial checks stalled in macOS file-read calls within the existing dependency tree. Validation continued in `/private/tmp/portfolio-phase17-verify` using fresh dependencies from the unchanged lockfile. `artifacts/phase17/source-comparison.json` confirms that all 67 compared source, locale, package, and configuration files matched the project. The project dependencies were subsequently refreshed successfully with `npm ci` from that same lockfile, and final validation was repeated in the normal project.

The browser emits nonfatal upstream deprecation warnings for Three's Clock use inside the renderer and Rapier's WASM initialization signature; Next development also emits font-preload and existing smooth-scroll warnings. These are recorded in the browser evidence. There were no runtime errors. Touch checks use Chrome device emulation, not physical iOS/Android hardware.

The Gemini integration, security, existing modal/session ownership, navigation, downloads, profile sections, and SEO implementation were not edited for Phase 17. No live voice session was started by verification.
