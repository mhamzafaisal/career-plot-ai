# Architecture — CareerPilot AI

## 1. Architectural Principles

1. **Next.js App Router, Server Components First**
   - Every route file (`src/app/layout.jsx` and all 10 `src/app/**/page.jsx` files) is a **Server Component** (no `'use client'` directive at the page or layout boundary).
   - Server pages load initial snapshots via `getInitialWorkspaceData()` in `src/services/careerService.js`, resolve dynamic URL search parameters (`await searchParams`), and pass serializable props into focused `'use client'` screen components under `src/components/screens/`.
2. **JavaScript Only (`.js` / `.jsx`)**
   - Zero TypeScript files (`.ts` / `.tsx`). Path aliasing (`@/* -> ./src/*`) is configured via `jsconfig.json`, and module contracts are documented with JSDoc annotations.
3. **Loosely Coupled Service Layer (`src/services/careerService.js`)**
   - UI screens never import raw mock generators directly for async operations; they go through `careerService.js` (`getInitialWorkspaceData`, `parseUploadedCv`, `parsePastedVacancy`, `exportDraftDocument`, `submitCohortInquiry`).
   - Swapping the offline bundled dataset (`src/data/mockDataset.js`) for live REST/GraphQL/database endpoints only requires updating `careerService.js` without rewriting screen components.
4. **Persistent Client Store with Hydration Safety**
   - `src/store/useCareerStore.js` uses `zustand` + `persist` (`localStorage` key `'careerpilot-ccg-v1'`) with `skipHydration: true`.
   - `AppShell.jsx` calls `useCareerStore.persist.rehydrate()` once on mount.
   - `useCareerData(initialData)` guards `hydrateFromServer(initialData)` behind `_hasHydrated && !_hasUserMutated && !localStorage.getItem('careerpilot-ccg-v1')` so full page reloads never clobber user edits with server seed props.
5. **Offline-Resilient Styling & Editorial Tokens**
   - Tailwind CSS v3 + Radix UI primitives wrapped as reusable shadcn/ui-style components in `src/components/ui/`.
   - Local system/CSS font variables (`--font-sans`, `--font-mono`) in `src/app/globals.css` ensure production builds succeed cleanly offline without remote font fetch failures.

---

## 2. Conditional Clerk Authentication Architecture

CareerPilot AI isolates `@clerk/nextjs` so the app runs cleanly both with and without Clerk keys:

| File | Responsibility |
| :--- | :--- |
| `src/lib/auth.js` | Server-side `hasClerkServerKeys()` checks that both `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (`pk_...`) and `CLERK_SECRET_KEY` (`sk_...`) are non-empty and not `REPLACE_ME` placeholders. |
| `src/middleware.js` | Evaluates `hasClerkServerKeys()` **inside** the `middleware(req, event)` handler. Returns `NextResponse.next()` when keys are absent, or delegates to `clerkMiddleware()` when configured. |
| `src/app/layout.jsx` | Reads `hasClerkServerKeys()` on the server and passes `clerkEnabled` as a boolean prop to `<ClerkClientProvider>` and `<AppShell>`. |
| `src/components/layout/ClerkClientProvider.jsx` | Wraps `{children}` in `<ClerkProvider>` only when `clerkEnabled === true`; otherwise renders `{children}` directly. |
| `src/components/layout/ClerkUserBadge.jsx` | Isolates `useUser()` and `<UserButton />` from `@clerk/nextjs`; only mounted by `Sidebar.jsx` when `clerkEnabled === true`. |
| `src/hooks/useAuthSession.js` | Zero `@clerk/nextjs` imports; supplies the `DEMO_PERSONA_USER` (`Aisha Khan`) session object cleanly in demo mode. |

---

## 3. Repository Structure

```text
d:\career-plot-ai
├── README.md
├── jsconfig.json
├── eslint.config.mjs
├── next.config.mjs
├── tailwind.config.js
├── postcss.config.mjs
├── .env.example
├── docs/
│   ├── PRODUCT_CONTEXT.md
│   ├── GOVERNANCE_AND_TRUST.md
│   ├── CAREER_CONTEXT_GRAPH.md
│   └── ARCHITECTURE.md
└── src/
    ├── middleware.js
    ├── app/
    │   ├── globals.css
    │   ├── layout.jsx
    │   ├── page.jsx                 # Screen 1: Overview
    │   ├── cv-review/page.jsx       # Screen 2: Review your CV
    │   ├── projects/page.jsx        # Screen 3: Project Evidence
    │   ├── matches/page.jsx         # Screen 4: Job Matches (?vacancyId=)
    │   ├── drafts/page.jsx          # Screen 5: Application Drafts (?vacancyId=)
    │   ├── tracker/page.jsx         # Screen 6: Application Tracker
    │   ├── interview/page.jsx       # Screen 7: Interview Practice (?question=)
    │   ├── roadmap/page.jsx         # Screen 8: Skill Roadmap
    │   ├── messages/page.jsx        # Screen 9: Recruiter Messages
    │   └── pricing/page.jsx         # Screen 10: Plans & Pricing
    ├── components/
    │   ├── ui/                      # Reusable Button, Badge, Card, Dialog, Tabs, Select, Input, Textarea, Switch, Checkbox
    │   ├── layout/                  # AppShell, Sidebar, TopBar, BrandMark, GovernanceDrawer, PasteVacancyModal, Clerk wrappers
    │   └── screens/                 # Client screen components for all 10 routes
    ├── data/
    │   └── mockDataset.js           # Bundled offline CCG seed dataset, plans catalog, 8 governance principles
    ├── hooks/
    │   ├── useCareerData.js         # Combines Zustand CCG store with memoized ccgEngine selectors
    │   └── useAuthSession.js        # Demo persona & auth session metadata hook
    ├── lib/
    │   ├── auth.js                  # Server-side Clerk key detection & demo persona identity
    │   ├── ccgEngine.js             # Pure deterministic match, parser, interview, KPI & roadmap functions
    │   └── utils.js                 # cn(), deterministic SESSION_REFERENCE_DATE date helpers, IDs
    ├── services/
    │   └── careerService.js         # Loosely coupled async service API + Blob client export
    └── store/
        └── useCareerStore.js        # Zustand store + persist ('careerpilot-ccg-v1') with skipHydration
```

---

## 4. Deep-Link & Query Parameter Flow

Server Components await `searchParams` (Next.js 15 async `searchParams` contract) and pass normalized props to client screens:
- `/matches?vacancyId=<id>` → `<JobMatchesScreen initialData={initialData} initialVacancyId={params?.vacancyId || null} />`
- `/drafts?vacancyId=<id>` → `<ApplicationDraftsScreen initialData={initialData} initialVacancyId={params?.vacancyId || null} />`
- `/interview?question=<1..5>` → `<InterviewPracticeScreen initialData={initialData} initialQuestion={Number(params.question) || null} />`

---

## 5. Replacing Mock Data with a Backend (Future Phase)

To connect a real database/API later:
1. Replace `getInitialWorkspaceData()` in `src/services/careerService.js` with authenticated server `fetch` calls.
2. Add mutation endpoints inside `careerService.js` (`saveProfileConfirmation`, `createProject`, `submitCohortInquiry`, etc.) and invoke them from store actions or screen handlers.
3. Keep `src/lib/ccgEngine.js` as shared deterministic validation/explanation logic or move matching endpoints server-side behind identical return contracts.
