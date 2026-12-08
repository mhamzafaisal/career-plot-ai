# CareerPilot AI — Your Personal AI Career Agent

**CareerPilot AI** is an interactive, evidence-grounded internship and early-career readiness workspace built for final-year Computer Science students in Pakistan (showcased through the **Aisha Khan** persona — Final-Year BSc CS student at GCUF, Faisalabad, Session 2026–2027).

Every screen is connected through a persistent **Career Context Graph (CCG)** across a 6-stage workflow (**Discover → Diagnose → Match → Prepare → Approve → Improve**) under strict human-in-the-loop governance:
- Zero fabricated credentials, grades, titles, or metrics
- Zero hiring probability percentages or employment guarantees
- Zero restricted-site scraping (user-pasted vacancies and permitted feeds only)
- Mandatory human confirmation gates before profile confirmation, CV/cover-letter revision acceptance, document export, external application submission, and recruiter message analysis/replies

---

## Quickstart

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Other Commands
- **Lint**: `npm run lint`
- **Production build**: `npm run build`
- **Production server**: `npm run start`

---

## Authentication Modes (Clerk vs. Instant Demo Mode)

CareerPilot AI runs out of the box with zero environment configuration:

1. **Demo Persona Mode (Default — Keys Unset)**
   - Leave `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` unset (or keep placeholders in `.env.example`).
   - `hasClerkServerKeys()` in `src/lib/auth.js` returns `false`, so `src/middleware.js` passes requests straight through and `<ClerkClientProvider>` mounts **no** Clerk providers or hooks.
   - The workspace launches directly as **Aisha Khan** (`BSc CS · Faisalabad`, `"Demo persona"` badge) using local bundled mock data + browser `localStorage` persistence (`careerpilot-ccg-v1`).
   - Click **Reset demo** in the top bar at any time to restore the initial seed dataset.

2. **Clerk Authentication Mode (Optional)**
   - Copy `.env.example` to `.env.local` and supply valid `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (`pk_...`) and `CLERK_SECRET_KEY` (`sk_...`).
   - `src/middleware.js` delegates to `clerkMiddleware()`, `<ClerkClientProvider>` wraps the app in `<ClerkProvider>`, and the sidebar displays `<ClerkUserBadge />` with Clerk's `<UserButton />`.

---

## 10-Screen Workspace Map

| # | Screen | Route | Primary Purpose |
| :- | :--- | :--- | :--- |
| 1 | **Overview** | `/` | Search spotlight (`NEXT DEADLINE`), 6-stage workflow ribbon, live KPIs, CV confirmation banner, and recent job matches |
| 2 | **Review your CV** | `/cv-review` | Replace/parse CV locally, edit extracted profile details, review diagnostics, and explicitly confirm profile accuracy |
| 3 | **Project Evidence** | `/projects` | Manage confirmed academic/capstone projects, supporting code/doc files, portfolio links, and `Use in applications` visibility |
| 4 | **Job Matches** | `/matches` | Paste new vacancies, inspect explainable `X of Y requirements evidenced` checklists, and review supporting project citations |
| 5 | **Application Drafts** | `/drafts` | Review CV diff suggestions and tailored cover letters, edit wording, approve changes, and export after accuracy confirmation |
| 6 | **Application Tracker** | `/tracker` | 4-stage Kanban (`Saved`, `Preparing`, `Applied`, `Interview`) + list view, upcoming actions, and external submission gate |
| 7 | **Interview Practice** | `/interview` | 5-question project-grounded rehearsal lab with live checklist feedback and active project examples |
| 8 | **Skill Roadmap** | `/roadmap` | Cross-vacancy recurring skill-gap prioritization (`Needed by X vacancies`) with interactive free-resource milestones |
| 9 | **Recruiter Messages** | `/messages` | Consent-gated message summarizer, editable draft replies, and explicit human approval before external sending |
| 10 | **Plans & Pricing** | `/pricing` | Transparent PKR tiers (`Free`, `Starter`, `Pro`, `Career Plus`), institutional cohort inquiry form, and 8 Governance Principles |

---

## Team Documentation (`docs/`)

Every team member (engineering, product, governance, QA) can understand the full system from the documentation in `docs/`:

- [`docs/PRODUCT_CONTEXT.md`](./docs/PRODUCT_CONTEXT.md) — Target persona, 6-stage workflow, PKR pricing & institutional cohort model, and stakeholder walkthrough script.
- [`docs/GOVERNANCE_AND_TRUST.md`](./docs/GOVERNANCE_AND_TRUST.md) — Non-negotiable trust boundaries, human-in-the-loop gates, and UI/code mapping for all 8 Governance Principles.
- [`docs/CAREER_CONTEXT_GRAPH.md`](./docs/CAREER_CONTEXT_GRAPH.md) — Complete CCG entity schemas, deterministic `ccgEngine.js` evaluators, and cross-screen propagation rules.
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — Next.js App Router JS-only Server-first architecture, `services/` abstraction pattern, Zustand `skipHydration` safety, and repository layout.
