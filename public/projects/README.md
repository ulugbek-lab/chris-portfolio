# Project preview provenance

All five WebP files show authentic application interfaces; no generated or illustrative replacement graphics are used.

- `safetruck-ai.webp`: verified repository dashboard screenshot from https://raw.githubusercontent.com/ulugbek-lab/safeTruckAi/develop/docs/assets/dashboard.png. Fitted proportionally to the common canvas. The live dashboard was also inspected; the repository asset avoids capturing a chart mid-animation.
- `tripora.webp`: browser capture of https://tripora-next.vercel.app/.
- `claritylm.webp`: browser capture of https://clarity-lm-rag.vercel.app/.
- `espresso.webp`: browser capture of https://espresso-yourself-frontend.vercel.app/.
- `visualsort.webp`: browser capture of https://visual-sort-ai-application.vercel.app/classify.

Captured/checked November 23, 2026. Screenshots are optimized to 1440 × 960 WebP canvases without stretching. These are UI previews, not evidence of model accuracy or production readiness. Numbers and example cards visible inside the original applications are not portfolio accomplishment claims.

## Verification scope

All five deployment entry pages loaded HTTP 200 without authentication. Tripora displayed packages; some agent-avatar requests were blocked. Espresso displayed menu products; a background video request was aborted. ClarityLM and SafeTruckAI displayed connected status, but that alone does not establish live model inference or persistent backend availability. No account creation, orders, incident writes, or user document uploads were performed.

## Repository evidence

- SafeTruckAI: repository README, including PPE tracking, human review, backend, and frontend stack.
- Tripora: frontend `pages/index.tsx`, `pages/travel-package/index.tsx`, frontend/backend `package.json`, and backend property resolver. Descriptions avoid claiming booking/payment functionality.
- ClarityLM: README plus `app/services/embeddings_service.py`, `llm_service.py`, and `qdrant_service.py`.
- Espresso Yourself: frontend README/package manifest and OrderService; backend package manifest and `src/router.ts`. The backend `READme` file is empty.
- VisualSort AI: README and `app.py`, including six waste categories and MobileNetV2 inference.

Real project links are stored in `src/data/projects.ts`; personal configuration is preserved separately.
