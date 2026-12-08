# Product Context — CareerPilot AI

## 1. Product Vision & Positioning

**CareerPilot AI ("Your Personal AI Career Agent")** helps final-year university students turn scattered coursework, project files, and unpolished CVs into **verifiable, role-tailored internship applications**—without fabricating claims, scraping restricted job boards, or selling false placement guarantees.

Unlike generic AI resume wrappers that invent inflated bullet points or output opaque "87% match scores", CareerPilot AI treats every CV claim, cover letter sentence, and interview example as a **citation back to confirmed student evidence**.

---

## 2. Target Persona: Aisha Khan

| Attribute | Prototype Detail |
| :--- | :--- |
| **Name** | Aisha Khan |
| **Academic Standing** | Final-Year BSc (Hons) Computer Science Student (Session 2026–2027) |
| **Institution & City** | Government College University Faisalabad (GCUF), Faisalabad, Pakistan |
| **Target Roles** | Software Developer Intern, Junior SQL & Backend Intern, Frontend Web Intern |
| **Core Confirmed Projects** | 1. *Retail Inventory & Stock Ledger System* (`schema.sql`, `stock-summary.sql`)<br>2. *Community Clinic Queue & Appointment Portal* (`api-routes.js`, `README.md`)<br>3. *Textile Loom Dispatch CSV-to-SQLite Cleaner* (`dispatch-etl.py` — initially marked `Needs review` / excluded from applications) |
| **Target Employer Ecosystem** | Local & regional Pakistani software employers (e.g., *Loomline Software*, *Chenab Tech Systems*, *Indus Digital Studio*, *Lyallpur Analytics*) via University Placement Boards, Company Careers Pages, and user-pasted descriptions |

---

## 3. The 6-Stage Career Readiness Workflow

CareerPilot AI organizes its 10 screens around six continuous stages shown on the Overview workflow ribbon:

1. **Discover** (`/`, `/matches`)
   - Collect vacancies ethically from permitted feeds (`University Placement Board`, `Company Careers Page`) or direct candidate input (`+ Paste a vacancy`).
2. **Diagnose** (`/cv-review`, `/projects`)
   - Parse the uploaded CV locally (`Aisha-Khan-CV.pdf`), surface unverified claims in `CV diagnostic` cards, and verify real project artifacts and supporting files (`schema.sql`, `api-routes.js`).
3. **Match** (`/matches`)
   - Evaluate each vacancy strictly via **requirement evidence coverage** (e.g., `"4 of 5 requirements evidenced"`), displaying green citations for evidenced skills and honest action prompts for gaps.
4. **Prepare** (`/drafts`, `/interview`, `/messages`)
   - Generate side-by-side CV diffs (`CURRENT CV` vs. `SUGGESTED REVISION`), grounded cover letters, 5 project-backed interview rehearsal prompts, and consent-gated recruiter reply drafts.
5. **Approve** (`/cv-review`, `/drafts`, `/tracker`, `/messages`)
   - Enforce explicit human-approval gates before confirming extracted CV details, accepting wording changes, exporting files, marking an application `Applied`, or approving/sending a recruiter reply.
6. **Improve** (`/roadmap`, `/tracker`)
   - Aggregate recurring unmatched requirements across all saved vacancies (`Needed by X vacancies`) into free, self-paced milestones that feed back into **Project Evidence**.

---

## 4. Freemium PKR Pricing & Institutional Cohort Model

Designed for Pakistani university students with accessible local pricing in **PKR** and zero hidden auto-renew traps or job-offer promises:

| Tier | Price (PKR) | Intended Audience | Core Capabilities |
| :--- | :--- | :--- | :--- |
| **Free** | `Rs. 0 /month` | Baseline student access | Up to 5 tracked vacancies & drafts, CV profile diagnostics, requirement evidence checklists, local browser persistence |
| **Starter** | `Rs. 499 /month` | Active internship applicants | Unlimited pasted vacancies & drafts, full 5-question interview lab, consent-gated recruiter summaries, clean TXT/MD exports |
| **Pro** | `Rs. 999 /month` | Multi-track CS seniors | Cross-vacancy recurring skill gap prioritization, unlimited project evidence files/links, multi-stage tracker, full audit trail |
| **Career Plus** | `Rs. 1,799 /month` | Cohort / mentor-guided prep | Everything in Pro + placement advisor review templates, role evaluation rubrics, regional employer prep packs |

### Institutional Cohort Option
Universities and career centers (such as **GCUF Career Placement Office, Faisalabad**) can submit a cohort inquiry directly on `/pricing` to sponsor graduating CS cohorts under transparent readiness metrics rather than vanity placement claims.

---

## 5. Stakeholder & Investor Walkthrough Script (5 Minutes)

Use this live flow to demonstrate cross-screen **Career Context Graph (CCG)** propagation and human-in-the-loop governance:

1. **Overview (`/`)**: Point out the `NEXT DEADLINE` navy spotlight (*Software Developer Intern · Loomline Software*), live KPIs, and the **Unconfirmed CV** warning banner.
2. **Review your CV (`/cv-review`)**: Show `Aisha-Khan-CV.pdf` and click **Confirm profile details**. Return to `/` or `/matches` to show the education requirement (`Final-year CS enrollment`) flip immediately to **Evidenced**.
3. **Project Evidence (`/projects`)**: Show *Retail Inventory & Stock Ledger System* (`schema.sql`, `stock-summary.sql`) and toggle **Use in applications** off/on on *Textile Loom Dispatch CSV-to-SQLite Cleaner* (`dispatch-etl.py`) to demonstrate live updates across Job Matches, Drafts, Interview Examples, and Skill Roadmap.
4. **Job Matches (`/matches`)**: Click **+ Paste a vacancy** in the workspace, paste a role requiring `Python` and `Docker`, and observe deterministic requirement extraction and **Skill Roadmap** (`/roadmap`) reprioritization (`Needed by X vacancies`).
5. **Application Drafts (`/drafts`)**: Inspect `CURRENT CV` vs. `SUGGESTED REVISION`, edit wording, click **Approve change**, then click **Export CV** to trigger the **Export Approval Modal** (requiring explicit accuracy confirmation before download).
6. **Application Tracker (`/tracker`)**: Attempt to move a card to **Applied** to demonstrate the **External Submission Confirmation Modal**.
7. **Interview Practice (`/interview`)**: Edit Question 2's practice answer to see live `Answer feedback` checklist updates alongside active project examples.
8. **Recruiter Messages (`/messages`)**: Select Bilal Tariq's message (`Awaiting consent`), grant informed consent via **Analyze message & draft reply**, review the caution/ask summary, check the confirmation box, and click **Approve reply**.
9. **Plans & Pricing (`/pricing`) & Trust Drawer**: Select **Starter (Rs. 499/mo)** to watch the TopBar plan badge update immediately, then open **Trust & governance** to inspect the live **Audit Log**.
