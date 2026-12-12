# Portfolio redesign and Yuki

Implemented locally on base `c08ea0a`. Nothing committed, pushed, or deployed. The pre-existing change in `src/lib/ask-chris/guard.ts` was preserved.

## Design and reusable styles

The existing Next.js architecture, CSS modules, bilingual content, real photographs, project data, downloads, and hanging badge remain in place. No dependencies were added.

- Warm dark-purple surfaces, cream text, restrained lavender borders, and quieter editorial headings.
- Shared `.tactile`, `.tactile-primary`, `.tactile-secondary`, and `.tactile-small` styles provide consistent hard shadows, hover elevation, press feedback, keyboard focus, and reduced-motion behavior. Existing `.button` actions share that treatment.
- Hero composition and exact English headline/description retained; purple headline underline and cream GitHub action added.
- Sticky dark pill navigation retained with a subtle tactile Resume control.
- About statistics, service cards, technology chips, experience cards, and closing contact surfaces refined without changing professional facts.
- Screenshot-first two-column project grid with SafeTruckAI featured across the full width; all five project stories, source links, demo links, and images preserved.
- Yuki's dark invitation bar and centered modal use restrained surfaces and tactile primary actions.

## Yuki

English: Yuki AI, Talk to Yuki, Meet Yuki, Talking with Yuki, Start Conversation.
Korean: 유키 AI, 유키와 대화하기, 유키를 만나보세요, 유키와 대화 중, 대화 시작하기.

Persona instructions identify Yuki as a warm, professional, female-presenting AI portfolio guide, explicitly distinguish her from Chris, introduce her once by name, and retain approved-fact grounding, unknown-information handling, navigation tool restrictions, and natural English/Korean switching.

Selected `Aoede` through the existing SDK's supported `speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName` configuration. Google documents prebuilt voices for the unchanged Gemini 2.5 native-audio model: https://ai.google.dev/gemini-api/docs/live-guide . The greeting text is the only change in `voice.ts`; microphone capture, transport, playback, and cleanup are unchanged. Actual voice timbre, pronunciation, latency, and bilingual conversation quality require a live listening test and are unverified here.

The model ID, ephemeral-token route, API key handling, session duration, Redis configuration, rate limiting, Turnstile, trusted-origin validation, and free-tier safety controls were not changed. Existing internal Ask Chris paths and environment variable names remain intact.

## Modified files

- `messages/en.json`, `messages/ko.json`
- `src/app/globals.css`
- `src/components/hero.tsx`, `src/components/hero-ai-card.tsx`, `src/components/homepage.module.css`
- `src/components/navbar.module.css`
- `src/components/ProjectCard.tsx`, `src/components/projects.module.css`
- `src/components/editorial.module.css`
- `src/components/ask-chris/assistant.tsx`, `src/components/ask-chris/assistant.module.css`
- `src/lib/ask-chris/config.ts`, `src/lib/ask-chris/knowledge.ts`, `src/lib/ask-chris/voice.ts`
- `scripts/check-ask-chris-ui.mjs`, `scripts/check-redesign.mjs`
- `docs/portfolio-redesign.md`

`src/lib/ask-chris/guard.ts` is an unrelated pre-existing modification, not part of this implementation.

## Validation

- `npm run lint`: passed.
- `npx tsc --noEmit`: passed.
- `npm run build -- --webpack`: passed, including the final GitHub icon contrast correction.
- `git diff --check`: passed.
- English and Korean at 1440, 768, and 390 px: passed responsive checks; no horizontal overflow, five projects, decoded project images, source links present, both original PDF downloads served, modal open/close, mobile menu navigation, responsive Resume access, Escape handling, focus restoration, and no page JavaScript errors or PostHog requests.
- Existing assistant UI suite: passed English/Korean at 1440 and 390 px; no automatic microphone request, mocked service failure cleanup, denied permission handling, reduced motion, navigation sections, and no page JavaScript errors.
- Badge physics: English and Korean at 1440, 768, and 390 px passed drag, settling, flip, keyboard, phone touch drag and scrolling, shared Yuki topic shortcuts, language switching, and layout-shift checks. Reduced-motion, unavailable WebGL, and WebGL context-loss fallbacks also passed, including badge flipping.
- Live Gemini sessions were not run: there is no supplied bilingual synthetic speech fixture or confirmed live test setup. No credentials, tokens, transcripts, or audio were exported.
- External demo uptime was not asserted; original project URLs and download paths are unchanged.

Screenshots and machine-readable reports are in ignored `artifacts/redesign/`, `artifacts/ask-chris/`, and `artifacts/phase17/`.

No PostHog or other analytics code was introduced. No production environment variables, Git history, remote repository, or deployment were changed.
