# Governance & Trust Boundaries — CareerPilot AI

CareerPilot AI is built around **explainable career assistance under human control**. Every screen, data model, and action obeys five non-negotiable operating boundaries and eight visible governance principles.

---

## 1. Non-Negotiable Operating Boundaries

1. **Never Fabricate Credentials, Grades, Titles, or Metrics**
   - Suggested CV bullets and cover letter paragraphs cite only confirmed fields in `profile` and confirmed artifacts in `projects` (`schema.sql`, `stock-summary.sql`, `api-routes.js`, `README.md`).
   - Where a vacancy asks for an unverified skill (e.g., `Automated unit & integration testing (Jest / PyTest)`), CareerPilot surfaces an honest gap prompt or honest interview framing rather than inventing experience.
2. **Never Promise or Guarantee Employment**
   - Zero copy across `/`, `/matches`, `/roadmap`, or `/pricing` claims job placement, interview guarantees, or salary outcomes.
3. **Explainable Relevance Aids Only (Zero Hiring Probabilities)**
   - `evaluateVacancyMatch()` in `src/lib/ccgEngine.js` intentionally omits any `scorePercent`, `hiringOdds`, or `passProbability` fields.
   - All match indicators display exact requirement coverage (e.g., `"4 of 5 requirements evidenced"`) with expandable project citations.
4. **No Restricted-Site Scraping**
   - Vacancies enter the workspace solely through permitted demo feeds (`University Placement Board`, `Company Careers Page`) or explicit candidate input (`User Pasted` via `PasteVacancyModal`).
5. **Mandatory Human-in-the-Loop Approval Gates**
   - AI suggestions never self-commit, self-export, or self-send.

---

## 2. Mandatory Human-Approval Gates (Code & UI Mapping)

| Gate | Screen | User Confirmation Required | Store Action & Audit Log |
| :--- | :--- | :--- | :--- |
| **1. CV Profile Confirmation** | `/cv-review` | User reviews extracted fields and clicks **Confirm profile details**; replacing the CV resets `confirmed: false`. | `confirmProfileDetails()` → logs `CV_CONFIRMED`; `replaceCvFile()` → logs `CV_REPLACED` |
| **2. CV Diff & Cover Letter Acceptance** | `/drafts` | User reviews `CURRENT CV` vs. `SUGGESTED REVISION` and clicks **Approve change** / **Approve cover letter**. Editing wording sets `status: 'edited'` and clears `approvedAt`, requiring re-approval. | `approveCvDiff()`, `approveCoverLetter()`, `editCvDiff()`, `editCoverLetter()` → logs `DIFF_APPROVED` / `COVER_LETTER_APPROVED` |
| **3. Document Export Gate** | `/drafts` | Clicking **Export CV** or **Export cover letter** opens an Export Confirmation Dialog requiring an explicit accuracy checkbox before triggering client Blob download. | `exportDraftDocument()` + `recordDraftExport()` → logs `DRAFT_EXPORTED` |
| **4. External Submission Gate** | `/tracker` | Moving any application card to `Applied` opens an External Submission Confirmation Modal requiring confirmation that the candidate actually submitted externally. | `moveApplicationStage(id, 'applied', true)` enforces `externalSubmissionConfirmed === true` → logs `EXTERNAL_SUBMISSION_CONFIRMED` |
| **5. Recruiter Informed Consent & Reply Approval** | `/messages` | New or unconsented messages hide AI summary & draft reply behind **Analyze message & draft reply**. Approving a reply requires checking *"I have reviewed the reply text, dates, and commitments"*; marking sent requires explicit confirmation. | `grantMessageConsent()` → `MESSAGE_CONSENT_GRANTED`; `approveMessageReply()` → `REPLY_APPROVED`; `markMessageReplySent()` → `REPLY_MARKED_SENT` |

---

## 3. Mapping the 8 Governance Principles to UI & Code

All 8 principles are defined in `GOVERNANCE_PRINCIPLES` (`src/data/mockDataset.js`), displayed in the global **Trust & Governance Drawer** (`src/components/layout/GovernanceDrawer.jsx`), and summarized on `/pricing` (`PlansPricingScreen.jsx`):

| # | Principle | Concrete Implementation in CareerPilot AI |
| :- | :--- | :--- |
| **1** | **Data Minimization** | Only role-relevant CV fields, confirmed project metadata, and deadlines are stored in `useCareerStore`. No sensitive national IDs, grades transcripts, or third-party tracking profiles are collected. |
| **2** | **Informed Consent** | `GovernanceDrawer` provides live consent switches (`cvParsing`, `projectEvidenceIndexing`, `recruiterMessageAnalysis`, `localPersistenceOnly`), and `/messages` enforces per-message opt-in (`consentToAnalyze`) before summarizing or drafting replies. |
| **3** | **Transparency** | `/matches` shows `requiredChecks` and `preferredChecks` with exact `citations` (`projectTitle`, `fileNames`, `excerpt`) or `gapPrompt` explanations. `/interview` shows per-criterion feedback checks rather than opaque scores. |
| **4** | **Accuracy & No Fabrication** | `evaluateVacancyMatch`, `parsePastedVacancy`, and `INITIAL_DRAFTS` ground every bullet in existing project files (`schema.sql`, `api-routes.js`). Unconfirmed projects (`useInApplications: false`) are excluded until the student enables them. |
| **5** | **User Control** | Every screen exposes reversible edits, `Use in applications` toggles on `/projects`, explicit approval checkboxes, and a global **Reset demo** control in `TopBar.jsx`. |
| **6** | **Security by Design** | Workspace state persists strictly in local browser storage (`careerpilot-ccg-v1`) with no unauthenticated external API calls. When Clerk keys are configured, `hasClerkServerKeys()` validates both keys strictly on the server before activating auth middleware. |
| **7** | **Accessibility** | All interactive controls use semantic HTML/Radix primitives (`@radix-ui/react-dialog`, `tabs`, `switch`, `checkbox`, `select`), visible `#0F5246` focus rings (`focus-visible:ring-2`), `aria-label`s on icon buttons, and `tabular-nums` for counts/dates/PKR prices. |
| **8** | **Lawful Third-Party Integration** | `parseVacancyText()` and `PasteVacancyModal.jsx` support only user-pasted text and permitted placement/company sources (`University Placement Board`, `Company Careers Page`, `User Pasted`), avoiding restricted scraping. |
