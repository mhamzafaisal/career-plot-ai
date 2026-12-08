# Career Context Graph (CCG) — Data Model & Propagation Rules

The **Career Context Graph (CCG)** is the single source of truth connecting all 10 screens of CareerPilot AI. Rather than storing isolated copies of CV text, job matches, drafts, or skill gaps, every screen reads from one normalized Zustand store (`src/store/useCareerStore.js`) and computes derived views through pure functions in `src/lib/ccgEngine.js` exposed via `src/hooks/useCareerData.js`.

---

## 1. Core CCG Entities (`src/data/mockDataset.js`)

### 1.1 `profile`
Represents extracted and user-confirmed candidate metadata:
```js
{
  id: 'aisha-khan',
  fullName: 'Aisha Khan',
  headline: 'Final-Year BSc Computer Science Student',
  degree: 'BSc (Hons) Computer Science',
  institution: 'GCUF, Faisalabad',
  session: '2026–2027',
  location: 'Faisalabad, Pakistan',
  email: 'aisha.khan.cs@example.edu.pk',
  phone: '+92 300 5550142',
  targetRoles: ['Software Developer Intern', 'Junior SQL & Backend Intern', 'Frontend Web Intern'],
  skills: ['SQL', 'PostgreSQL', 'Database Normalization', 'JavaScript', 'React', 'Node.js', 'REST APIs', 'Git'],
  cvFile: {
    fileName: 'Aisha-Khan-CV.pdf',
    sizeLabel: '214 KB',
    uploadedAt: '2026-03-10',
    parseStatus: 'extracted',
  },
  confirmed: false,
  confirmedAt: null,
}
```

### 1.2 `projects` (`Array<Project>`)
Verified student evidence powering match checklists, draft citations, interview examples, and roadmap coverage:
```js
{
  id: 'proj-inventory-sql',
  type: 'ACADEMIC PROJECT', // 'ACADEMIC PROJECT' | 'CAPSTONE' | 'FREELANCE' | 'OPEN SOURCE'
  title: 'Retail Inventory & Stock Ledger System',
  summary: '...',
  personalContribution: '...',
  tools: ['PostgreSQL', 'SQL', 'Database Normalization', 'Indexing'],
  skillTags: ['sql', 'postgresql', 'database normalization', 'indexing', 'relational database'],
  verifiableResult: 'Reduced stock-reconciliation query runtime by 42% across 18,000+ simulated SKU rows.',
  confirmedDate: '2026-03-08',
  status: 'Confirmed', // 'Confirmed' | 'Needs review'
  useInApplications: true,
  files: [
    { id: 'f-1', name: 'schema.sql', kind: 'sql', label: 'SQL Schema (3NF tables & constraints)', url: null }
  ]
}
```

### 1.3 `vacancies` (`Array<Vacancy>`)
Structured internship listings from permitted feeds or user-pasted descriptions:
```js
{
  id: 'vac-loomline',
  title: 'Software Developer Intern',
  company: 'Loomline Software',
  location: 'Faisalabad',
  workMode: 'On-site', // 'On-site' | 'Hybrid' | 'Remote'
  deadline: '2026-04-05',
  source: 'University Placement Board', // 'University Placement Board' | 'Company Careers Page' | 'User Pasted'
  sourceSummary: '...',
  rawDescription: '...',
  pastedAt: '2026-03-11',
  isUserPasted: false,
  requirements: {
    required: [{ id, label, keywords, skillKey, requiresProfileEducation? }],
    preferred: [{ id, label, keywords, skillKey }]
  }
}
```

### 1.4 `drafts` (`Record<vacancyId, DraftRecord>`)
Per-vacancy tailored CV diffs, cover letter, approval timestamps, and export history:
```js
{
  vacancyId: 'vac-loomline',
  cvDiffs: [
    {
      id: 'diff-proj-1',
      sectionLabel: 'Project experience',
      currentText: '...',
      suggestedText: '...',
      editedText: null,
      linkedProjectIds: ['proj-inventory-sql'],
      status: 'in_review', // 'in_review' | 'approved' | 'edited'
      approvedAt: null
    }
  ],
  coverLetter: {
    subject: '...',
    body: '...',
    editedBody: null,
    status: 'in_review', // 'in_review' | 'approved' | 'edited'
    approvedAt: null,
    linkedProjectIds: ['proj-inventory-sql', 'proj-clinic-portal']
  },
  exportHistory: []
}
```

### 1.5 `applications` (`Array<ApplicationRecord>`)
Kanban pipeline items linked by `vacancyId`:
```js
{
  id: 'app-loomline',
  vacancyId: 'vac-loomline',
  stage: 'preparing', // 'saved' | 'preparing' | 'applied' | 'interview'
  nextAction: 'Approve CV project experience diff & export CV',
  dueDate: '2026-04-02',
  notes: '...',
  externalSubmissionConfirmed: false,
  updatedAt: '2026-03-12'
}
```

### 1.6 `interview`
5 structured technical & honesty rehearsal prompts (`activeQuestionIndex` initialized to `1` → `"QUESTION 2 OF 5"`):
```js
{
  activeQuestionIndex: 1,
  questions: [
    {
      id: 'iq-2',
      number: 2,
      topicTag: 'REST APIs & Debugging',
      linkedProjectIds: ['proj-clinic-portal'],
      questionText: '...',
      practiceAnswer: '...',
      targetCriteria: ['...'],
      sampleHint: '...',
      lastUpdatedAt: '2026-03-12'
    }
  ]
}
```

### 1.7 `skillRoadmap`
Tracks milestone progress keyed by `skillKey` (`not_started` | `in_progress` | `completed`):
```js
{
  milestonesBySkillKey: {
    'automated-testing': {
      skillKey: 'automated-testing',
      skillName: 'Automated Unit & Integration Testing (Jest / PyTest)',
      status: 'in_progress',
      steps: [{ id: 's-1', title: '...', resourceNote: '...', completed: true }]
    }
  }
}
```

### 1.8 `recruiterMessages`
Consent-gated recruiter communications (`replyStatus`: `'awaiting_consent'` | `'draft_ready'` | `'approved'` | `'sent_confirmed'`):
```js
{
  id: 'msg-1',
  senderName: 'Bilal Tariq (Tech Lead)',
  company: 'Loomline Software',
  roleTitle: 'Software Developer Intern',
  receivedAt: '2026-03-12',
  rawMessage: '...',
  consentToAnalyze: false,
  summary: { ask, workMode, deadline, caution },
  draftReply: '...',
  replyStatus: 'awaiting_consent',
  approvedAt: null
}
```

### 1.9 `governance`
Stores `activePlanId` (`'free' | 'starter' | 'pro' | 'career-plus'`), `cohortInquiry`, `consents`, and `auditLog` (latest 50 governance events).

---

## 2. Pure CCG Evaluators (`src/lib/ccgEngine.js`)

| Function | Inputs | Derived Output |
| :--- | :--- | :--- |
| `evaluateVacancyMatch(vacancy, projects, profile)` | Vacancy, all projects, profile | `{ evidencedCount, totalRequired, preferredEvidencedCount, totalPreferred, summaryLabel, requiredChecks, preferredChecks, supportingProjects }` |
| `parseVacancyText(input)` | Title, company, location, workMode, deadline, source, rawDescription | Normalized `Vacancy` with extracted `required` & `preferred` criteria using `SKILL_DICTIONARY` |
| `evaluateInterviewAnswer(question, practiceAnswer, activeProjects)` | Active question, answer string, active projects | `{ checks: [{ id, label, met, detail }], suggestion }` |
| `computeWorkspaceKpis(applications, vacancies, drafts)` | Applications, vacancies, drafts | `{ activeApplications, upcomingDeadlines, scheduledInterviews, draftsInReview }` |
| `getNextDeadlineSpotlight(vacancies, applications, projects, profile)` | Vacancies, applications, projects, profile | `{ vacancy, application, match, daysRemaining }` |
| `computeSkillRoadmapGaps(vacancies, projects, skillRoadmap)` | Vacancies, projects, milestones | Ordered array of `{ skillKey, skillName, frequencyCount, impactedVacancies, isCurrentlyEvidenced, milestone }` |
| `analyzeRecruiterMessage(rawMessage, meta)` | Message text + sender metadata | `{ summary: { ask, workMode, deadline, caution }, draftReply }` |

---

## 3. Cross-Screen Propagation Rules

1. **Toggle `useInApplications` or Add/Edit Project (`/projects`)**
   - Immediately updates `vacancyMatchesById` on `/` and `/matches`.
   - Updates `Evidence used` files on `/drafts`.
   - Updates `Examples you can draw on` on `/interview`.
   - Recomputes `isCurrentlyEvidenced` and gap ordering on `/roadmap`.
2. **Confirm or Replace CV Details (`/cv-review`)**
   - `replaceCvFile` resets `profile.confirmed = false` and restores `Review`/`Extracted` diagnostic status.
   - `confirmProfileDetails` sets `profile.confirmed = true`, dismisses the Overview confirmation banner, unlocks `requiresProfileEducation` checks in `evaluateVacancyMatch`, and appends `CV_CONFIRMED` to `governance.auditLog`.
3. **Paste a Vacancy (`+ Paste a vacancy` modal)**
   - Adds the new vacancy, creates a grounded draft in `drafts`, optionally creates a `Saved` application in `applications`, and synthesizes any newly introduced missing skills on `/roadmap`.
4. **Edit or Approve Drafts (`/drafts`)**
   - `editCvDiff` / `editCoverLetter` sets `status: 'edited'` and clears `approvedAt` so explicit re-approval is always required.
   - `approveCvDiff` / `approveCoverLetter` updates `draftsInReview` KPI on `/`.
5. **Move Tracker Stage (`/tracker`)**
   - Immediately updates Overview KPIs (`scheduledInterviews`, `upcomingDeadlines`) and `Upcoming actions`.
   - Moving to `applied` requires `externalSubmissionConfirmed === true`.
6. **Complete Roadmap Milestone Step (`/roadmap`)**
   - Updates step completion and recalculates `milestone.status` (`not_started` → `in_progress` → `completed`).
7. **Select Plan (`/pricing`)**
   - Updates `governance.activePlanId`, immediately updating the plan badge in `TopBar.jsx` and logging `PLAN_SELECTED`.
