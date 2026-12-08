/**
 * Bundled offline Career Context Graph (CCG) dataset for CareerPilot AI.
 * Grounded in the Aisha Khan persona (Final-Year BSc CS Student, GCUF Faisalabad, 2026–2027).
 */

export const WORKFLOW_STAGES = [
  { id: 'discover', label: 'Discover', step: 1 },
  { id: 'diagnose', label: 'Diagnose', step: 2 },
  { id: 'match', label: 'Match', step: 3 },
  { id: 'prepare', label: 'Prepare', step: 4 },
  { id: 'approve', label: 'Approve', step: 5 },
  { id: 'improve', label: 'Improve', step: 6 },
];

export const GOVERNANCE_PRINCIPLES = [
  {
    id: 'data-minimization',
    title: 'Data Minimization',
    description: 'Only role-relevant CV fields, confirmed projects, and explicit deadlines are retained in your workspace.',
  },
  {
    id: 'informed-consent',
    title: 'Informed Consent',
    description: 'Recruiter messages and CV revisions stay unanalyzed or unapplied until you explicitly grant consent.',
  },
  {
    id: 'transparency',
    title: 'Transparency',
    description: 'Every match badge explains which specific requirement is evidenced and which project file backs it up.',
  },
  {
    id: 'accuracy',
    title: 'Accuracy & No Fabrication',
    description: 'Zero invented grades, titles, or metrics. Missing facts are flagged as prompts for you to supply.',
  },
  {
    id: 'user-control',
    title: 'User Control',
    description: 'Mandatory human approval gates guard CV profile confirmation, diff edits, exports, and external submissions.',
  },
  {
    id: 'security-by-design',
    title: 'Security by Design',
    description: 'Prototype state remains local in your browser with optional Clerk authentication when configured.',
  },
  {
    id: 'accessibility',
    title: 'Accessibility',
    description: 'Keyboard-navigable controls, visible focus rings, tabular numbers, and high-contrast editorial surfaces.',
  },
  {
    id: 'lawful-integration',
    title: 'Lawful Third-Party Integration',
    description: 'No automated scraping of restricted boards—only user-pasted descriptions and permitted university/company feeds.',
  },
];

export const PLANS_CATALOG = [
  {
    id: 'free',
    name: 'Free',
    pricePkr: 'Rs. 0',
    period: '/month',
    badge: 'Current baseline',
    tagline: 'Core internship workspace for final-year students getting started.',
    features: [
      'Up to 5 tracked vacancies & drafts',
      'CV profile review & evidence diagnostics',
      'Requirement evidence checklists (no probability scores)',
      'Local browser workspace persistence',
    ],
  },
  {
    id: 'starter',
    name: 'Starter',
    pricePkr: 'Rs. 499',
    period: '/month',
    badge: 'Student pick',
    tagline: 'Expanded application drafts and structured interview practice.',
    features: [
      'Unlimited pasted vacancies & tailored drafts',
      'Full 5-question project-grounded interview lab',
      'Consent-gated recruiter message summaries',
      'Clean Markdown & TXT export history',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    pricePkr: 'Rs. 999',
    period: '/month',
    badge: 'Most popular',
    tagline: 'Priority skill-gap roadmap and multi-role evidence mapping.',
    features: [
      'Cross-vacancy recurring skill gap prioritization',
      'Unlimited project evidence files & portfolio links',
      'Multi-stage application tracker & reminders',
      'Full governance audit trail export',
    ],
  },
  {
    id: 'career-plus',
    name: 'Career Plus',
    pricePkr: 'Rs. 1,799',
    period: '/month',
    badge: 'Cohort ready',
    tagline: 'Guided placement readiness with mentor feedback checkpoints.',
    features: [
      'Everything in Pro plus placement advisor review templates',
      'Mock technical evaluation rubrics per target role',
      'Dedicated Faisalabad & Lahore employer prep packs',
      'Priority university placement office sync',
    ],
  },
];

export const INITIAL_PROFILE = {
  id: 'aisha-khan',
  fullName: 'Aisha Khan',
  headline: 'Final-Year BSc Computer Science Student',
  degree: 'BSc (Hons) Computer Science',
  institution: 'GCUF, Faisalabad',
  session: '2026–2027',
  location: 'Faisalabad, Pakistan',
  email: 'aisha.khan.cs@example.edu.pk',
  phone: '+92 300 5550142',
  targetRoles: [
    'Software Developer Intern',
    'Junior SQL & Backend Intern',
    'Frontend Web Intern',
  ],
  skills: [
    'SQL',
    'PostgreSQL',
    'Database Normalization',
    'JavaScript',
    'React',
    'Node.js',
    'REST APIs',
    'Git',
  ],
  cvFile: {
    fileName: 'Aisha-Khan-CV.pdf',
    sizeLabel: '214 KB',
    uploadedAt: '2026-03-10',
    parseStatus: 'extracted',
  },
  confirmed: false,
  confirmedAt: null,
};

export const INITIAL_PROJECTS = [
  {
    id: 'proj-inventory-sql',
    type: 'ACADEMIC PROJECT',
    title: 'Retail Inventory & Stock Ledger System',
    summary:
      'Relational inventory schema and reporting queries for multi-branch retail stock tracking in Faisalabad.',
    personalContribution:
      'Designed 3NF PostgreSQL tables, wrote composite indexes, and authored stock-reconciliation SQL views.',
    tools: ['PostgreSQL', 'SQL', 'Database Normalization', 'Indexing'],
    skillTags: [
      'sql',
      'postgresql',
      'database normalization',
      'indexing',
      'relational database',
    ],
    verifiableResult:
      'Reduced stock-reconciliation query runtime by 42% across 18,000+ simulated SKU rows.',
    confirmedDate: '2026-03-08',
    status: 'Confirmed',
    useInApplications: true,
    files: [
      {
        id: 'f-1',
        name: 'schema.sql',
        kind: 'sql',
        label: 'SQL Schema (3NF tables & constraints)',
        url: null,
      },
      {
        id: 'f-2',
        name: 'stock-summary.sql',
        kind: 'sql',
        label: 'Reporting & Reconciliation Queries',
        url: null,
      },
    ],
  },
  {
    id: 'proj-clinic-portal',
    type: 'CAPSTONE',
    title: 'Community Clinic Queue & Appointment Portal',
    summary:
      'Full-stack JavaScript scheduling app helping outpatient reception desks track patient token queues.',
    personalContribution:
      'Built React reception dashboard, Express/Node.js REST API endpoints, validation middleware, and Git branch workflow.',
    tools: ['JavaScript', 'React', 'Node.js', 'REST APIs', 'Git'],
    skillTags: [
      'javascript',
      'react',
      'node.js',
      'rest apis',
      'git',
      'web development',
    ],
    verifiableResult:
      'Handled 120 simulated concurrent booking requests with zero duplicate token assignments during lab testing.',
    confirmedDate: '2026-03-06',
    status: 'Confirmed',
    useInApplications: true,
    files: [
      {
        id: 'f-3',
        name: 'api-routes.js',
        kind: 'code',
        label: 'Express REST API Routes',
        url: null,
      },
      {
        id: 'f-4',
        name: 'README.md',
        kind: 'doc',
        label: 'Architecture & Setup Notes',
        url: null,
      },
    ],
  },
  {
    id: 'proj-textile-etl',
    type: 'ACADEMIC PROJECT',
    title: 'Textile Loom Dispatch CSV-to-SQLite Cleaner',
    summary:
      'Coursework Python script normalizing daily loom production CSV sheets into clean SQLite summary tables.',
    personalContribution:
      'Authored Pandas cleanup pipeline handling missing shift timestamps and exporting daily loom utilization summaries.',
    tools: ['Python', 'Pandas', 'SQLite', 'CSV ETL'],
    skillTags: ['python', 'pandas', 'sqlite', 'etl', 'csv'],
    verifiableResult:
      'Processed 6,400 weekly shift rows into validated SQLite tables in under 1.8 seconds during coursework demo.',
    confirmedDate: '2026-02-24',
    status: 'Needs review',
    useInApplications: false,
    files: [
      {
        id: 'f-5',
        name: 'dispatch-etl.py',
        kind: 'code',
        label: 'Python Pandas ETL Script',
        url: null,
      },
    ],
  },
];

export const INITIAL_VACANCIES = [
  {
    id: 'vac-loomline',
    title: 'Software Developer Intern',
    company: 'Loomline Software',
    location: 'Faisalabad',
    workMode: 'On-site',
    deadline: '2026-04-05',
    source: 'University Placement Board',
    sourceSummary: 'Posted for final-year CS internship cohort (Spring/Summer 2026).',
    rawDescription:
      'Loomline Software (Susan Road, Faisalabad) is hiring a final-year BSc Computer Science student as a Software Developer Intern (On-site). Required: strong relational database and SQL query design (PostgreSQL preferred), JavaScript web application development with React or Node.js, REST API integration and Git collaboration, final-year BSc/BS CS enrollment, and familiarity with automated unit or integration testing (Jest or PyTest). Preferred: Python scripting for CSV/data cleanup or ETL, and container basics with Docker.',
    pastedAt: '2026-03-11',
    isUserPasted: false,
    requirements: {
      required: [
        {
          id: 'req-1',
          label: 'Relational database & SQL query design',
          keywords: ['sql', 'postgresql', 'database normalization', 'relational database'],
          skillKey: 'sql',
        },
        {
          id: 'req-2',
          label: 'JavaScript web application development',
          keywords: ['javascript', 'react', 'node.js'],
          skillKey: 'javascript',
        },
        {
          id: 'req-3',
          label: 'REST API integration & Git collaboration',
          keywords: ['rest apis', 'git', 'node.js'],
          skillKey: 'rest-apis',
        },
        {
          id: 'req-4',
          label: 'Final-year CS enrollment (BSc / BS)',
          keywords: ['bsc', 'computer science', 'degree'],
          skillKey: 'cs-degree',
          requiresProfileEducation: true,
        },
        {
          id: 'req-5',
          label: 'Automated unit & integration testing (Jest / PyTest)',
          keywords: ['jest', 'pytest', 'unit testing', 'automated testing'],
          skillKey: 'automated-testing',
        },
      ],
      preferred: [
        {
          id: 'pref-1',
          label: 'Python scripting for data cleanup or ETL',
          keywords: ['python', 'pandas', 'etl'],
          skillKey: 'python',
        },
        {
          id: 'pref-2',
          label: 'Container basics (Docker) for local dev',
          keywords: ['docker', 'containers'],
          skillKey: 'docker',
        },
      ],
    },
  },
  {
    id: 'vac-chenab-sql',
    title: 'Junior SQL & Backend Intern',
    company: 'Chenab Tech Systems',
    location: 'Faisalabad',
    workMode: 'Hybrid',
    deadline: '2026-04-09',
    source: 'Company Careers Page',
    sourceSummary: 'Chenab Tech Systems early-career engineering intake (Kohinoor City, Faisalabad).',
    rawDescription:
      'Chenab Tech Systems seeks a Junior SQL & Backend Intern (Hybrid, Faisalabad) to support ERP reporting modules. Required: PostgreSQL schema design and SQL reporting queries, database indexing and normalization, Node.js REST API fundamentals, and final-year BSc/BS Computer Science standing. Preferred: automated backend testing with Jest/Supertest and Python CSV ETL scripts.',
    pastedAt: '2026-03-10',
    isUserPasted: false,
    requirements: {
      required: [
        {
          id: 'req-c1',
          label: 'PostgreSQL schema & SQL reporting queries',
          keywords: ['sql', 'postgresql', 'relational database'],
          skillKey: 'sql',
        },
        {
          id: 'req-c2',
          label: 'Database normalization & query indexing',
          keywords: ['database normalization', 'indexing', 'postgresql'],
          skillKey: 'indexing',
        },
        {
          id: 'req-c3',
          label: 'Node.js REST API fundamentals',
          keywords: ['node.js', 'rest apis', 'javascript'],
          skillKey: 'rest-apis',
        },
        {
          id: 'req-c4',
          label: 'Final-year CS degree progress',
          keywords: ['bsc', 'computer science'],
          skillKey: 'cs-degree',
          requiresProfileEducation: true,
        },
      ],
      preferred: [
        {
          id: 'pref-c1',
          label: 'Automated API testing (Jest / Supertest)',
          keywords: ['jest', 'unit testing', 'automated testing'],
          skillKey: 'automated-testing',
        },
        {
          id: 'pref-c2',
          label: 'Python CSV ETL scripting',
          keywords: ['python', 'pandas', 'etl'],
          skillKey: 'python',
        },
      ],
    },
  },
  {
    id: 'vac-indus-web',
    title: 'Frontend Web Intern',
    company: 'Indus Digital Studio',
    location: 'Lahore / Remote',
    workMode: 'Remote',
    deadline: '2026-04-14',
    source: 'Company Careers Page',
    sourceSummary: 'Remote frontend internship open to final-year CS candidates across Punjab.',
    rawDescription:
      'Indus Digital Studio is recruiting a Remote Frontend Web Intern. Required: JavaScript and React component development, REST API consumption, Git pull-request workflow, and automated component/unit testing (Jest / React Testing Library). Preferred: accessible UI design systems and Docker local setup.',
    pastedAt: '2026-03-09',
    isUserPasted: false,
    requirements: {
      required: [
        {
          id: 'req-i1',
          label: 'JavaScript & React component development',
          keywords: ['javascript', 'react'],
          skillKey: 'javascript',
        },
        {
          id: 'req-i2',
          label: 'REST API consumption & state handling',
          keywords: ['rest apis', 'node.js', 'javascript'],
          skillKey: 'rest-apis',
        },
        {
          id: 'req-i3',
          label: 'Git version control & clean commit history',
          keywords: ['git'],
          skillKey: 'git',
        },
        {
          id: 'req-i4',
          label: 'Automated frontend unit testing (Jest)',
          keywords: ['jest', 'unit testing', 'automated testing'],
          skillKey: 'automated-testing',
        },
      ],
      preferred: [
        {
          id: 'pref-i1',
          label: 'Accessible UI component libraries & Tailwind',
          keywords: ['tailwind', 'accessibility', 'ui systems'],
          skillKey: 'ui-systems',
        },
        {
          id: 'pref-i2',
          label: 'Docker container workflow',
          keywords: ['docker', 'containers'],
          skillKey: 'docker',
        },
      ],
    },
  },
  {
    id: 'vac-lyallpur-qa',
    title: 'Junior QA & Data Automation Intern',
    company: 'Lyallpur Analytics',
    location: 'Faisalabad',
    workMode: 'On-site',
    deadline: '2026-04-18',
    source: 'University Placement Board',
    sourceSummary: 'GCUF placement cell listing for textile analytics data quality internship.',
    rawDescription:
      'Lyallpur Analytics (Faisalabad) seeks a Junior QA & Data Automation Intern. Required: SQL validation queries, Python data cleanup scripting (Pandas/CSV), automated test suites (PyTest or Jest), and Git collaboration. Preferred: PostgreSQL indexing and REST API verification.',
    pastedAt: '2026-03-08',
    isUserPasted: false,
    requirements: {
      required: [
        {
          id: 'req-l1',
          label: 'SQL data validation & relational checks',
          keywords: ['sql', 'postgresql', 'sqlite'],
          skillKey: 'sql',
        },
        {
          id: 'req-l2',
          label: 'Python scripting & CSV ETL cleanup',
          keywords: ['python', 'pandas', 'etl', 'csv'],
          skillKey: 'python',
        },
        {
          id: 'req-l3',
          label: 'Automated test scripts (PyTest / Jest)',
          keywords: ['pytest', 'jest', 'automated testing', 'unit testing'],
          skillKey: 'automated-testing',
        },
        {
          id: 'req-l4',
          label: 'Git repository workflow',
          keywords: ['git'],
          skillKey: 'git',
        },
      ],
      preferred: [
        {
          id: 'pref-l1',
          label: 'PostgreSQL indexing basics',
          keywords: ['indexing', 'postgresql'],
          skillKey: 'indexing',
        },
        {
          id: 'pref-l2',
          label: 'REST API endpoint verification',
          keywords: ['rest apis'],
          skillKey: 'rest-apis',
        },
      ],
    },
  },
];

export const INITIAL_DRAFTS = {
  'vac-loomline': {
    vacancyId: 'vac-loomline',
    cvDiffs: [
      {
        id: 'diff-proj-1',
        sectionLabel: 'Project experience',
        currentText: 'Built a database project in SQL for a retail store during 6th semester.',
        suggestedText:
          'Designed a 3NF PostgreSQL inventory schema (schema.sql) and indexed reporting views (stock-summary.sql), cutting stock-reconciliation query runtime by 42% across 18,000+ simulated SKU rows.',
        editedText: null,
        linkedProjectIds: ['proj-inventory-sql'],
        status: 'in_review',
        approvedAt: null,
      },
      {
        id: 'diff-summary-1',
        sectionLabel: 'Role-aligned summary',
        currentText: 'Computer Science student looking for software internship.',
        suggestedText:
          'Final-year BSc Computer Science student (GCUF, Faisalabad) with confirmed coursework projects in PostgreSQL query design and JavaScript/REST API development (api-routes.js).',
        editedText: null,
        linkedProjectIds: ['proj-inventory-sql', 'proj-clinic-portal'],
        status: 'in_review',
        approvedAt: null,
      },
    ],
    coverLetter: {
      subject: 'Application for Software Developer Intern — Aisha Khan (BSc CS, GCUF)',
      body: `Dear Loomline Software Hiring Team,\n\nI am a final-year BSc (Hons) Computer Science student at GCUF, Faisalabad, applying for the Software Developer Intern role listed on the University Placement Board.\n\nIn my academic and capstone work, I designed a 3NF PostgreSQL stock ledger (schema.sql, stock-summary.sql) that reduced reconciliation query runtime by 42% across 18,000+ simulated SKU rows, and built a React and Node.js clinic queue portal (api-routes.js, README.md) handling 120 simulated concurrent booking requests without duplicate tokens.\n\nWhile I have not yet added formal Jest or PyTest suites to my repositories, I am actively practicing automated unit testing as part of my preparation and welcome the opportunity to discuss my project code during an on-site conversation in Faisalabad.\n\nSincerely,\nAisha Khan`,
      editedBody: null,
      status: 'in_review',
      approvedAt: null,
      linkedProjectIds: ['proj-inventory-sql', 'proj-clinic-portal'],
    },
    exportHistory: [],
  },
  'vac-chenab-sql': {
    vacancyId: 'vac-chenab-sql',
    cvDiffs: [
      {
        id: 'diff-chenab-1',
        sectionLabel: 'Database & SQL highlights',
        currentText: 'Familiar with PostgreSQL and SQL queries in university labs.',
        suggestedText:
          'Authored 3NF PostgreSQL tables, composite indexes, and stock-summary views (schema.sql, stock-summary.sql), improving reconciliation query speed by 42% on 18,000+ simulated SKU rows.',
        editedText: null,
        linkedProjectIds: ['proj-inventory-sql'],
        status: 'approved',
        approvedAt: '2026-03-11T10:15:00Z',
      },
    ],
    coverLetter: {
      subject: 'Application for Junior SQL & Backend Intern — Aisha Khan',
      body: `Dear Chenab Tech Systems Team,\n\nI am writing to express my interest in the Junior SQL & Backend Intern opening in Faisalabad. My coursework and capstone projects focus directly on PostgreSQL schema normalization, composite query indexing, and Node.js REST API endpoints.\n\nI would be glad to walk through schema.sql, stock-summary.sql, and api-routes.js during a technical interview.\n\nBest regards,\nAisha Khan`,
      editedBody: null,
      status: 'approved',
      approvedAt: '2026-03-11T10:20:00Z',
      linkedProjectIds: ['proj-inventory-sql', 'proj-clinic-portal'],
    },
    exportHistory: [
      {
        id: 'exp-1',
        type: 'cv',
        fileName: 'Aisha-Khan-Chenab-SQL-CV.txt',
        exportedAt: '2026-03-11T10:25:00Z',
      },
    ],
  },
  'vac-indus-web': {
    vacancyId: 'vac-indus-web',
    cvDiffs: [
      {
        id: 'diff-indus-1',
        sectionLabel: 'Frontend & API project bullet',
        currentText: 'Made a clinic appointment website using React.',
        suggestedText:
          'Built a React reception queue dashboard connected to Express REST endpoints (api-routes.js, README.md), processing 120 simulated concurrent bookings with zero token collisions.',
        editedText: null,
        linkedProjectIds: ['proj-clinic-portal'],
        status: 'approved',
        approvedAt: '2026-03-10T14:00:00Z',
      },
    ],
    coverLetter: {
      subject: 'Frontend Web Intern Application — Aisha Khan',
      body: `Dear Indus Digital Studio Team,\n\nI am applying for the remote Frontend Web Intern position. Through my capstone clinic queue portal (api-routes.js, README.md), I gained practical experience building React interfaces backed by structured REST APIs and Git feature branches.\n\nWarm regards,\nAisha Khan`,
      editedBody: null,
      status: 'approved',
      approvedAt: '2026-03-10T14:10:00Z',
      linkedProjectIds: ['proj-clinic-portal'],
    },
    exportHistory: [
      {
        id: 'exp-2',
        type: 'cv',
        fileName: 'Aisha-Khan-Indus-Frontend-CV.txt',
        exportedAt: '2026-03-10T14:20:00Z',
      },
    ],
  },
  'vac-lyallpur-qa': {
    vacancyId: 'vac-lyallpur-qa',
    cvDiffs: [
      {
        id: 'diff-lyallpur-1',
        sectionLabel: 'Data validation summary',
        currentText: 'Completed coursework in Python and databases.',
        suggestedText:
          'Validated relational inventory records in PostgreSQL (schema.sql) and built a coursework Python/Pandas CSV cleaner (add confirmed details when project review is complete).',
        editedText: null,
        linkedProjectIds: ['proj-inventory-sql'],
        status: 'in_review',
        approvedAt: null,
      },
    ],
    coverLetter: {
      subject: 'Junior QA & Data Automation Intern — Aisha Khan',
      body: `Dear Lyallpur Analytics Hiring Team,\n\nI am a final-year BSc Computer Science student at GCUF, Faisalabad, interested in the Junior QA & Data Automation Intern role. My confirmed SQL work focuses on relational integrity and reconciliation queries (schema.sql, stock-summary.sql), and I am expanding my automated testing coverage with Jest and PyTest.\n\nSincerely,\nAisha Khan`,
      editedBody: null,
      status: 'in_review',
      approvedAt: null,
      linkedProjectIds: ['proj-inventory-sql'],
    },
    exportHistory: [],
  },
};

export const INITIAL_APPLICATIONS = [
  {
    id: 'app-loomline',
    vacancyId: 'vac-loomline',
    stage: 'preparing',
    nextAction: 'Approve CV project experience diff & export CV',
    dueDate: '2026-04-02',
    notes: 'Confirmed Loomline office is on Susan Road, Faisalabad.',
    externalSubmissionConfirmed: false,
    updatedAt: '2026-03-12',
  },
  {
    id: 'app-chenab',
    vacancyId: 'vac-chenab-sql',
    stage: 'interview',
    nextAction: 'Practice Question 2 on REST API debugging & SQL indexing',
    dueDate: '2026-03-22',
    notes: 'Shortlisted for technical screen with Chenab backend team.',
    externalSubmissionConfirmed: true,
    updatedAt: '2026-03-12',
  },
  {
    id: 'app-indus',
    vacancyId: 'vac-indus-web',
    stage: 'applied',
    nextAction: 'Follow up after portfolio review window closes',
    dueDate: '2026-04-14',
    notes: 'Submitted externally via Indus Digital careers form.',
    externalSubmissionConfirmed: true,
    updatedAt: '2026-03-10',
  },
  {
    id: 'app-lyallpur',
    vacancyId: 'vac-lyallpur-qa',
    stage: 'saved',
    nextAction: 'Review Textile ETL project before drafting tailored CV',
    dueDate: '2026-04-16',
    notes: 'Listed on GCUF University Placement Board.',
    externalSubmissionConfirmed: false,
    updatedAt: '2026-03-09',
  },
];

export const INITIAL_INTERVIEW = {
  activeQuestionIndex: 1, // Starts on Question 2 of 5
  questions: [
    {
      id: 'iq-1',
      number: 1,
      topicTag: 'SQL & Data Modeling',
      linkedProjectIds: ['proj-inventory-sql'],
      questionText:
        'Walk me through a database performance issue you solved and how you verified the improvement.',
      practiceAnswer:
        'In my Retail Inventory & Stock Ledger System (schema.sql and stock-summary.sql), multi-branch stock reconciliation queries slowed down as SKU rows grew. I normalized the tables to 3NF in PostgreSQL and added composite indexes on branch and SKU columns, which cut reconciliation runtime by 42% across 18,000+ simulated SKU rows.',
      targetCriteria: [
        'Mentions specific schema or index design',
        'Cites concrete project file or tool',
        'States verifiable before/after result',
      ],
      sampleHint:
        'Reference your 3NF schema and composite indexing in schema.sql and stock-summary.sql.',
      lastUpdatedAt: '2026-03-11',
    },
    {
      id: 'iq-2',
      number: 2,
      topicTag: 'REST APIs & Debugging',
      linkedProjectIds: ['proj-clinic-portal'],
      questionText:
        'How did you prevent duplicate records or race conditions in your Clinic Queue API endpoints?',
      practiceAnswer:
        'In our Community Clinic Queue Portal (api-routes.js), two reception desks could request the next patient token at the same time. I added server-side input validation and sequential token generation checks inside our Express route handler, then tested 120 simulated concurrent requests to confirm zero duplicate tokens.',
      targetCriteria: [
        'Explains root cause of concurrency or validation bug',
        'Cites concrete file or endpoint implementation',
        'Includes verification check without inventing production claims',
      ],
      sampleHint:
        'Draw on api-routes.js and README.md from your Clinic Queue Portal and mention your 120 simulated request test.',
      lastUpdatedAt: '2026-03-12',
    },
    {
      id: 'iq-3',
      number: 3,
      topicTag: 'Team Git Workflow',
      linkedProjectIds: ['proj-clinic-portal'],
      questionText:
        'Describe how you used Git branches and code reviews when collaborating on a feature.',
      practiceAnswer:
        'While building the Community Clinic Queue Portal, I kept backend API changes isolated on feature branches before merging into main so UI updates did not break endpoint contracts.',
      targetCriteria: [
        'Describes branch or pull-request workflow',
        'Links to a real team or capstone repository',
        'Explains how merge conflicts or regressions were avoided',
      ],
      sampleHint:
        'Add how README.md documented API contracts so teammates could review endpoints cleanly.',
      lastUpdatedAt: '2026-03-10',
    },
    {
      id: 'iq-4',
      number: 4,
      topicTag: 'Honesty on Skill Gaps',
      linkedProjectIds: ['proj-clinic-portal', 'proj-inventory-sql'],
      questionText:
        'The internship lists automated testing with Jest or PyTest, which is not yet on your CV. How would you answer that honestly?',
      practiceAnswer:
        'I have verified my endpoints and SQL views through structured manual and simulated load checks, and I have not yet shipped a full Jest suite in production. I am currently completing unit test exercises on my clinic validation routes so I can contribute automated tests early in the internship.',
      targetCriteria: [
        'Acknowledges missing skill transparently without fabricating experience',
        'Connects adjacent confirmed verification habits',
        'Shows concrete active learning step',
      ],
      sampleHint:
        'Connect your active Jest validation practice step from your Skill Roadmap to api-routes.js.',
      lastUpdatedAt: '2026-03-11',
    },
    {
      id: 'iq-5',
      number: 5,
      topicTag: 'Architecture Tradeoffs',
      linkedProjectIds: ['proj-inventory-sql', 'proj-clinic-portal'],
      questionText:
        'Why did you choose a normalized relational schema for the inventory project instead of storing flat JSON records?',
      practiceAnswer:
        'Inventory stock movements across branches require strict foreign-key integrity and predictable aggregation queries. Using 3NF PostgreSQL tables in schema.sql prevented orphaned stock updates and made stock-summary.sql views straightforward to index.',
      targetCriteria: [
        'Compares relational vs alternative storage tradeoff',
        'Cites data integrity or query requirement',
        'Grounds decision in schema.sql or project evidence',
      ],
      sampleHint:
        'Highlight foreign-key constraints and indexed stock-summary.sql views.',
      lastUpdatedAt: '2026-03-09',
    },
  ],
};

export const INITIAL_SKILL_ROADMAP = {
  milestonesBySkillKey: {
    'automated-testing': {
      skillKey: 'automated-testing',
      skillName: 'Automated Unit & Integration Testing (Jest / PyTest)',
      status: 'in_progress',
      steps: [
        {
          id: 's-1',
          title: 'Write 5 unit tests for clinic queue token validation in api-routes.js',
          resourceNote: 'Official Jest Getting Started docs (free)',
          completed: true,
        },
        {
          id: 's-2',
          title: 'Add integration test script to README.md and push file evidence',
          resourceNote: 'Node built-in test runner / Supertest guide (free)',
          completed: false,
        },
      ],
    },
    python: {
      skillKey: 'python',
      skillName: 'Python Scripting & CSV ETL Validation',
      status: 'not_started',
      steps: [
        {
          id: 'p-1',
          title: 'Confirm and review dispatch-etl.py evidence in Project Evidence',
          resourceNote: 'Existing coursework project (proj-textile-etl)',
          completed: false,
        },
        {
          id: 'p-2',
          title: 'Add PyTest assertions for malformed CSV shift rows',
          resourceNote: 'PyTest Official Quickstart (free)',
          completed: false,
        },
      ],
    },
    docker: {
      skillKey: 'docker',
      skillName: 'Container Basics (Docker) for Local Development',
      status: 'not_started',
      steps: [
        {
          id: 'd-1',
          title: 'Containerize local PostgreSQL instance with a sample docker-compose.yml',
          resourceNote: 'Docker Official Getting Started Guide (free)',
          completed: false,
        },
        {
          id: 'd-2',
          title: 'Document local container startup steps in project README.md',
          resourceNote: 'Docker Hub Postgres image docs (free)',
          completed: false,
        },
      ],
    },
    'ui-systems': {
      skillKey: 'ui-systems',
      skillName: 'Accessible UI Component Patterns & Tailwind',
      status: 'not_started',
      steps: [
        {
          id: 'u-1',
          title: 'Audit clinic portal forms for keyboard focus and ARIA labels',
          resourceNote: 'WAI-ARIA Authoring Practices Guide (free)',
          completed: false,
        },
      ],
    },
  },
};

export const INITIAL_RECRUITER_MESSAGES = [
  {
    id: 'msg-1',
    senderName: 'Bilal Tariq (Tech Lead)',
    company: 'Loomline Software',
    roleTitle: 'Software Developer Intern',
    receivedAt: '2026-03-12',
    rawMessage:
      'Hi Aisha, we saw your university placement board profile for the Software Developer Intern role in Faisalabad. Could you share one SQL or JavaScript project sample (such as your schema or API work) and let us know if you are available for a 25-minute on-site technical chat at our Susan Road office this Tuesday at 11:00 AM?',
    consentToAnalyze: false,
    summary: {
      ask: 'Share a SQL or JavaScript project sample and confirm availability for Tuesday 11:00 AM on-site technical chat.',
      workMode: 'On-site (Susan Road, Faisalabad)',
      deadline: 'Reply within 48 hours',
      caution: 'Verify your Tuesday 11:00 AM class/exam schedule before confirming attendance.',
    },
    draftReply:
      'Assalam-o-Alaikum Bilal,\n\nThank you for reaching out regarding the Software Developer Intern role at Loomline Software. I would be glad to attend an on-site technical chat at your Susan Road office this Tuesday at 11:00 AM.\n\nFor my project samples, I have attached links/files from my PostgreSQL inventory schema (schema.sql, stock-summary.sql) and my Clinic Queue REST API portal (api-routes.js, README.md).\n\nPlease let me know if any additional details would be helpful ahead of Tuesday.\n\nBest regards,\nAisha Khan',
    replyStatus: 'awaiting_consent',
    approvedAt: null,
  },
  {
    id: 'msg-2',
    senderName: 'Sana Mahmood (Talent Coordinator)',
    company: 'Chenab Tech Systems',
    roleTitle: 'Junior SQL & Backend Intern',
    receivedAt: '2026-03-11',
    rawMessage:
      'Hello Aisha, thank you for applying to Chenab Tech Systems. Our backend lead reviewed your SQL summary and would like to schedule a 30-minute hybrid screen next week. Please confirm your preferred afternoon slot between 2:00 PM and 4:30 PM.',
    consentToAnalyze: true,
    summary: {
      ask: 'Confirm preferred afternoon slot (2:00 PM–4:30 PM) for a 30-minute hybrid backend screen.',
      workMode: 'Hybrid (Faisalabad)',
      deadline: 'Confirm slot before Friday',
      caution: 'Double-check afternoon lab timings before locking a window.',
    },
    draftReply:
      'Assalam-o-Alaikum Sana,\n\nThank you for the update on the Junior SQL & Backend Intern role at Chenab Tech Systems. I am available next Tuesday or Wednesday between 2:30 PM and 4:00 PM for the 30-minute hybrid technical screen.\n\nLooking forward to speaking with your backend lead.\n\nBest regards,\nAisha Khan',
    replyStatus: 'draft_ready',
    approvedAt: null,
  },
];

export const INITIAL_GOVERNANCE = {
  activePlanId: 'free',
  cohortInquiry: {
    submitted: false,
    institution: '',
    contactEmail: '',
  },
  consents: {
    cvParsing: true,
    projectEvidenceIndexing: true,
    recruiterMessageAnalysis: false,
    localPersistenceOnly: true,
  },
  auditLog: [
    {
      id: 'log-1',
      timestamp: '2026-03-10T09:30:00Z',
      actionType: 'CV_EXTRACTED',
      targetLabel: 'Aisha-Khan-CV.pdf',
      details: 'Parsed locally into draft profile awaiting human confirmation.',
    },
    {
      id: 'log-2',
      timestamp: '2026-03-11T10:25:00Z',
      actionType: 'DRAFT_EXPORTED',
      targetLabel: 'Junior SQL & Backend Intern — Chenab Tech Systems',
      details: 'Exported confirmed CV revision after user approval check.',
    },
  ],
};

/**
 * Returns a fresh snapshot of the initial CCG dataset.
 */
export function createInitialMockDataset() {
  return {
    profile: structuredClone(INITIAL_PROFILE),
    projects: structuredClone(INITIAL_PROJECTS),
    vacancies: structuredClone(INITIAL_VACANCIES),
    drafts: structuredClone(INITIAL_DRAFTS),
    applications: structuredClone(INITIAL_APPLICATIONS),
    interview: structuredClone(INITIAL_INTERVIEW),
    skillRoadmap: structuredClone(INITIAL_SKILL_ROADMAP),
    recruiterMessages: structuredClone(INITIAL_RECRUITER_MESSAGES),
    governance: structuredClone(INITIAL_GOVERNANCE),
  };
}
