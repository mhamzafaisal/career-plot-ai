---
description: CareerPilot AI workspace engineering, verification, and safety rules
---

# CareerPilot AI — Workspace Rules

## 1. Build & Verification Scope
- **Do not run `npm run build` or heavy E2E/Playwright test suites (`tests/e2e-playwright.mjs`) for small or localized fixes** (such as UI tweaks, copy/asset updates, `.gitignore` edits, or styling adjustments).
- For small fixes, rely on fast, targeted verification (e.g., `npx eslint` on changed files, or `node --test tests/ccg-regression.test.mjs` only when `ccgEngine`, `useCareerStore`, `careerService`, or `auth` logic changes).
- Reserve full production builds (`npm run build`) and full Playwright E2E runs for major multi-screen changes, release readiness checks, or when explicitly requested by the owner.

## 2. Tech Stack & Architecture Rules
- **JavaScript only (`.js` / `.jsx`)**: Do not introduce TypeScript (`.ts` / `.tsx`) files.
- **Server Components first**: Keep `src/app/layout.jsx` and all `src/app/**/page.jsx` entrypoints as Server Components; isolate `'use client'` boundaries in `src/components/`.
- **Loosely coupled service pattern**: Route async data/mock operations through `src/services/careerService.js` and shared state through `src/store/useCareerStore.js` and custom hooks (`src/hooks/`).
- **UI components**: Reuse primitives from `src/components/ui/` (shadcn/ui-style) and Tailwind CSS tokens matching the CareerPilot AI brand.
- **Conditional Clerk auth**: Never break zero-key `"Aisha Khan"` demo-persona fallback when Clerk environment variables are absent.

## 3. Trust Boundaries & Governance
- Never fabricate candidate credentials, represent match relevance as hiring probabilities, guarantee employment, or imply restricted-site scraping.
- Preserve all human-in-the-loop approval gates before profile confirmation, CV/cover-letter acceptance, export, external submission, and recruiter message replies.

## 4. Repository Safety
- Never run `git commit` or `git push` without the owner's explicit permission.
