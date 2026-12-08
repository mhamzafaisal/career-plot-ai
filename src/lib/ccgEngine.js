import {
  SESSION_REFERENCE_DATE,
  computeDaysRemaining,
  createId,
  normalizeToken,
} from '@/lib/utils';

const SKILL_DICTIONARY = [
  {
    skillKey: 'sql',
    label: 'Relational database & SQL query design',
    skillName: 'SQL & Relational Databases',
    keywords: ['sql', 'postgresql', 'postgres', 'mysql', 'sqlite', 'relational database', 'database'],
  },
  {
    skillKey: 'indexing',
    label: 'Database normalization & query indexing',
    skillName: 'Database Normalization & Indexing',
    keywords: ['normalization', '3nf', 'indexing', 'index', 'query optimization'],
  },
  {
    skillKey: 'javascript',
    label: 'JavaScript web application development',
    skillName: 'JavaScript & React Development',
    keywords: ['javascript', 'js', 'react', 'next.js', 'frontend', 'web application'],
  },
  {
    skillKey: 'rest-apis',
    label: 'REST API design & backend integration',
    skillName: 'REST APIs & Node.js Backend',
    keywords: ['rest', 'api', 'apis', 'node.js', 'nodejs', 'express', 'backend'],
  },
  {
    skillKey: 'git',
    label: 'Git version control & collaboration',
    skillName: 'Git & Pull-Request Workflow',
    keywords: ['git', 'github', 'version control', 'pull request'],
  },
  {
    skillKey: 'automated-testing',
    label: 'Automated unit & integration testing (Jest / PyTest)',
    skillName: 'Automated Unit & Integration Testing (Jest / PyTest)',
    keywords: ['jest', 'pytest', 'unit test', 'unit testing', 'integration test', 'automated testing', 'qa'],
  },
  {
    skillKey: 'python',
    label: 'Python scripting & CSV ETL workflows',
    skillName: 'Python Scripting & CSV ETL Validation',
    keywords: ['python', 'pandas', 'etl', 'csv', 'data cleanup'],
  },
  {
    skillKey: 'docker',
    label: 'Container basics (Docker) for local development',
    skillName: 'Container Basics (Docker)',
    keywords: ['docker', 'container', 'containers'],
  },
  {
    skillKey: 'ui-systems',
    label: 'Accessible UI components & Tailwind CSS',
    skillName: 'Accessible UI Component Patterns & Tailwind',
    keywords: ['tailwind', 'accessibility', 'aria', 'ui design', 'css'],
  },
  {
    skillKey: 'typescript',
    label: 'Type-safe JavaScript / TypeScript basics',
    skillName: 'TypeScript Fundamentals',
    keywords: ['typescript', 'ts'],
  },
  {
    skillKey: 'graphql',
    label: 'GraphQL API schemas',
    skillName: 'GraphQL API schemas',
    keywords: ['graphql'],
  },
  {
    skillKey: 'ci-cd',
    label: 'CI/CD pipelines & automated workflows',
    skillName: 'CI/CD & GitHub Actions',
    keywords: ['ci/cd', 'ci-cd', 'github actions', 'continuous integration'],
  },
  {
    skillKey: 'cs-degree',
    label: 'Final-year CS enrollment (BSc / BS)',
    skillName: 'Computer Science Degree Progress',
    keywords: ['bsc', 'bs cs', 'computer science', 'final-year', 'degree'],
    requiresProfileEducation: true,
  },
];

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function textContainsKeyword(normalizedText, keyword) {
  const token = normalizeToken(keyword);
  if (!token) return false;
  const pattern = new RegExp(`(^|[^a-z0-9])${escapeRegExp(token)}($|[^a-z0-9])`, 'i');
  return pattern.test(normalizedText);
}

function projectMatchesKeywords(project, keywords = []) {
  const haystack = [
    project.title,
    project.summary,
    project.personalContribution,
    ...(project.tools || []),
    ...(project.skillTags || []),
    ...(project.files || []).map((f) => `${f.name} ${f.label || ''}`),
  ]
    .map(normalizeToken)
    .join(' | ');

  return keywords.some((kw) => textContainsKeyword(haystack, kw));
}

function buildProjectCitation(project) {
  return {
    projectId: project.id,
    projectTitle: project.title,
    fileNames: (project.files || []).map((f) => f.name),
    excerpt:
      project.verifiableResult ||
      project.personalContribution ||
      project.summary ||
      'Confirmed project artifact',
  };
}

function evaluateSingleRequirement(req, activeProjects, allProjects, profile) {
  if (req.requiresProfileEducation) {
    const isConfirmed = Boolean(profile?.confirmed);
    const hasDegree = Boolean(profile?.degree && profile?.institution);
    if (isConfirmed && hasDegree) {
      return {
        id: req.id,
        label: req.label,
        skillKey: req.skillKey,
        status: 'evidenced',
        citations: [
          {
            projectId: 'profile-education',
            projectTitle: `${profile.degree} · ${profile.institution}`,
            fileNames: [profile.cvFile?.fileName || 'CV Profile'],
            excerpt: `Confirmed ${profile.degree} (${profile.session || '2026–2027'}) at ${profile.institution}.`,
          },
        ],
        gapPrompt: null,
      };
    }
    return {
      id: req.id,
      label: req.label,
      skillKey: req.skillKey,
      status: 'gap',
      citations: [],
      gapPrompt:
        'Confirm your degree and university details on Review your CV to unlock verified education evidence.',
    };
  }

  const keywords = req.keywords && req.keywords.length > 0 ? req.keywords : [req.skillKey || req.label];
  const matchedActive = activeProjects.filter((p) => projectMatchesKeywords(p, keywords));

  if (matchedActive.length > 0) {
    return {
      id: req.id,
      label: req.label,
      skillKey: req.skillKey,
      status: 'evidenced',
      citations: matchedActive.map(buildProjectCitation),
      gapPrompt: null,
    };
  }

  const matchedInactive = allProjects.filter(
    (p) => !p.useInApplications && projectMatchesKeywords(p, keywords)
  );

  const gapPrompt =
    matchedInactive.length > 0
      ? `Your project "${matchedInactive[0].title}" matches this requirement but is currently toggled off from applications. Enable "Use in applications" on Project Evidence or add another confirmed artifact.`
      : 'No confirmed project evidence yet. Add a supporting project file or practice this skill in your Skill Roadmap.';

  return {
    id: req.id,
    label: req.label,
    skillKey: req.skillKey,
    status: 'gap',
    citations: [],
    gapPrompt,
  };
}

/**
 * Evaluates a vacancy strictly as explainable requirement evidence coverage.
 * Never returns hiring probability scores or percentage predictions.
 *
 * @param {object} vacancy
 * @param {Array<object>} projects
 * @param {object} profile
 */
export function evaluateVacancyMatch(vacancy, projects = [], profile = {}) {
  const allProjects = Array.isArray(projects) ? projects : [];
  const activeProjects = allProjects.filter((p) => Boolean(p.useInApplications));

  const requiredList = vacancy?.requirements?.required || [];
  const preferredList = vacancy?.requirements?.preferred || [];

  const requiredChecks = requiredList.map((req) =>
    evaluateSingleRequirement(req, activeProjects, allProjects, profile)
  );
  const preferredChecks = preferredList.map((req) =>
    evaluateSingleRequirement(req, activeProjects, allProjects, profile)
  );

  const evidencedCount = requiredChecks.filter((c) => c.status === 'evidenced').length;
  const totalRequired = requiredChecks.length;
  const preferredEvidencedCount = preferredChecks.filter((c) => c.status === 'evidenced').length;
  const totalPreferred = preferredChecks.length;

  const citedProjectIds = new Set();
  [...requiredChecks, ...preferredChecks].forEach((check) => {
    (check.citations || []).forEach((cit) => {
      if (cit.projectId && cit.projectId !== 'profile-education') {
        citedProjectIds.add(cit.projectId);
      }
    });
  });

  const supportingProjects = activeProjects.filter((p) => citedProjectIds.has(p.id));

  return {
    evidencedCount,
    totalRequired,
    preferredEvidencedCount,
    totalPreferred,
    summaryLabel: `${evidencedCount} of ${totalRequired} requirements evidenced`,
    requiredChecks,
    preferredChecks,
    supportingProjects,
  };
}

/**
 * Parses a user-pasted vacancy description into a structured Vacancy record
 * without any automated scraping.
 *
 * @param {{
 *   title: string,
 *   company: string,
 *   location?: string,
 *   workMode?: string,
 *   deadline?: string,
 *   source?: string,
 *   rawDescription: string
 * }} input
 */
export function parseVacancyText({
  title,
  company,
  location = 'Faisalabad',
  workMode = 'On-site',
  deadline = '2026-04-20',
  source = 'User Pasted',
  rawDescription = '',
}) {
  const cleanTitle = (title || 'Software Engineering Intern').trim();
  const cleanCompany = (company || 'Partner Employer').trim();
  const raw = String(rawDescription || '').trim();

  // Split only on section-header markers (start/newline/sentence boundary + colon/header cue)
  // so inline modifiers like "(PostgreSQL preferred)" stay in the required section.
  const preferredHeaderRegex =
    /(?:^|\n|\.\s+|;\s+)\s*(?:preferred(?:\s+(?:skills|qualifications|requirements|experience))?|nice\s+to\s+have|bonus(?:\s+(?:skills|points|qualifications))?|optional(?:\s+(?:skills|requirements))?)\s*(?::|-|\n|\b(?:include|are)\b)/i;
  const headerMatch = preferredHeaderRegex.exec(raw);
  const requiredRaw = headerMatch ? raw.slice(0, headerMatch.index) : raw;
  const preferredRaw = headerMatch
    ? raw.slice(headerMatch.index + headerMatch[0].length)
    : '';
  const requiredSegment = normalizeToken(requiredRaw);
  const preferredSegment = normalizeToken(preferredRaw);

  const required = [];
  const preferred = [];
  const seenSkills = new Set();

  SKILL_DICTIONARY.forEach((entry, idx) => {
    const inPreferred =
      preferredSegment &&
      entry.keywords.some((kw) => textContainsKeyword(preferredSegment, kw));
    const inRequired = entry.keywords.some((kw) =>
      textContainsKeyword(requiredSegment, kw)
    );

    if (inRequired && !seenSkills.has(entry.skillKey)) {
      seenSkills.add(entry.skillKey);
      required.push({
        id: `req-p-${idx + 1}`,
        label: entry.label,
        keywords: entry.keywords,
        skillKey: entry.skillKey,
        ...(entry.requiresProfileEducation ? { requiresProfileEducation: true } : {}),
      });
    } else if (inPreferred && !seenSkills.has(entry.skillKey)) {
      seenSkills.add(entry.skillKey);
      preferred.push({
        id: `pref-p-${idx + 1}`,
        label: entry.label,
        keywords: entry.keywords,
        skillKey: entry.skillKey,
      });
    }
  });

  if (required.length === 0) {
    required.push(
      {
        id: 'req-p-fallback-1',
        label: 'Software development fundamentals & SQL/JavaScript coursework',
        keywords: ['sql', 'javascript', 'react', 'node.js'],
        skillKey: 'javascript',
      },
      {
        id: 'req-p-fallback-2',
        label: 'Final-year CS enrollment (BSc / BS)',
        keywords: ['bsc', 'computer science'],
        skillKey: 'cs-degree',
        requiresProfileEducation: true,
      }
    );
  }

  return {
    id: createId('vac'),
    title: cleanTitle,
    company: cleanCompany,
    location: (location || 'Faisalabad').trim(),
    workMode: workMode || 'On-site',
    deadline: deadline || '2026-04-20',
    source: source || 'User Pasted',
    sourceSummary: `Added via ${source || 'User Pasted'} workflow (no automated scraping).`,
    rawDescription:
      raw ||
      `${cleanTitle} at ${cleanCompany} (${location}, ${workMode}). Submitted directly by candidate.`,
    pastedAt: SESSION_REFERENCE_DATE,
    isUserPasted: true,
    requirements: {
      required,
      preferred,
    },
  };
}

/**
 * Evaluates a candidate's practice interview answer against question criteria
 * and currently active project artifacts.
 *
 * @param {object} question
 * @param {string} practiceAnswer
 * @param {Array<object>} activeProjects
 */
export function evaluateInterviewAnswer(question, practiceAnswer = '', activeProjects = []) {
  const answer = String(practiceAnswer || '').trim();
  const normalizedAnswer = normalizeToken(answer);
  const criteria = question?.targetCriteria || [
    'Addresses the technical scenario clearly',
    'Cites concrete project file or tool evidence',
    'States a verifiable outcome or honest learning step',
  ];

  const fileTokens = activeProjects.flatMap((p) =>
    (p.files || []).map((f) => normalizeToken(f.name))
  );
  const toolTokens = activeProjects.flatMap((p) => [
    normalizeToken(p.title),
    ...(p.tools || []).map(normalizeToken),
  ]);

  const hasSubstance = answer.length >= 60;
  const citesProjectOrFile =
    fileTokens.some((f) => f && normalizedAnswer.includes(f)) ||
    toolTokens.some((t) => t && t.length > 2 && normalizedAnswer.includes(t));
  const hasMetricOrVerification =
    /\d+/.test(answer) ||
    /(test|tested|verified|confirm|prevent|reduced|check|honest|not yet|learning)/i.test(answer);

  const checkStates = [
    {
      met: hasSubstance,
      metDetail: 'Includes a clear step-by-step explanation of your approach.',
      gapDetail: 'Expand your explanation to at least 2–3 specific sentences.',
    },
    {
      met: citesProjectOrFile,
      metDetail: 'References confirmed project files or tools from your active portfolio.',
      gapDetail: 'Name a specific file or tool (e.g., schema.sql, api-routes.js, PostgreSQL).',
    },
    {
      met: hasMetricOrVerification,
      metDetail: 'Mentions a verifiable check, outcome, or honest gap step.',
      gapDetail: 'Add how you verified the result—or transparently note what you are practicing next.',
    },
  ];

  const checks = criteria.map((label, idx) => {
    const state = checkStates[idx] || checkStates[checkStates.length - 1];
    return {
      id: `chk-${question?.id || 'q'}-${idx + 1}`,
      label,
      met: state.met,
      detail: state.met ? state.metDetail : state.gapDetail,
    };
  });

  const unmet = checks.filter((c) => !c.met);
  let suggestion =
    'Strong grounded answer. Keep your phrasing concise when speaking with the interviewer.';

  if (unmet.length > 0) {
    suggestion = `To strengthen this response: ${unmet[0].detail}`;
  } else if (question?.sampleHint) {
    suggestion = `Ready for rehearsal. Tip: ${question.sampleHint}`;
  }

  return {
    checks,
    suggestion,
  };
}

/**
 * Computes top-level Overview KPI counts from live store slices.
 *
 * @param {Array<object>} applications
 * @param {Array<object>} vacancies
 * @param {Record<string, object>} drafts
 */
export function computeWorkspaceKpis(applications = [], vacancies = [], drafts = {}) {
  const apps = Array.isArray(applications) ? applications : [];
  const vacs = Array.isArray(vacancies) ? vacancies : [];

  const activeApplications = apps.length;
  const scheduledInterviews = apps.filter((a) => a.stage === 'interview').length;

  const appliedVacancyIds = new Set(
    apps.filter((a) => a.stage === 'applied').map((a) => a.vacancyId)
  );

  const upcomingDeadlines = vacs.filter((v) => {
    if (appliedVacancyIds.has(v.id)) return false;
    const days = computeDaysRemaining(v.deadline);
    return days >= 0 && days <= 45;
  }).length;

  const draftsInReview = Object.values(drafts || {}).filter((draft) => {
    const hasPendingDiff = (draft.cvDiffs || []).some((d) => d.status !== 'approved');
    const coverPending = draft.coverLetter && draft.coverLetter.status !== 'approved';
    return hasPendingDiff || coverPending;
  }).length;

  return {
    activeApplications,
    upcomingDeadlines,
    scheduledInterviews,
    draftsInReview,
  };
}

/**
 * Selects the nearest upcoming deadline vacancy and computes its evidence match.
 *
 * @param {Array<object>} vacancies
 * @param {Array<object>} applications
 * @param {Array<object>} projects
 * @param {object} profile
 */
export function getNextDeadlineSpotlight(
  vacancies = [],
  applications = [],
  projects = [],
  profile = {}
) {
  const vacs = Array.isArray(vacancies) ? vacancies : [];
  const apps = Array.isArray(applications) ? applications : [];
  if (vacs.length === 0) {
    return { vacancy: null, application: null, match: null, daysRemaining: 0 };
  }

  const appByVacancy = new Map(apps.map((a) => [a.vacancyId, a]));

  const sorted = [...vacs].sort((a, b) => {
    const appA = appByVacancy.get(a.id);
    const appB = appByVacancy.get(b.id);
    const appliedA = appA?.stage === 'applied' ? 1 : 0;
    const appliedB = appB?.stage === 'applied' ? 1 : 0;
    if (appliedA !== appliedB) return appliedA - appliedB;
    return computeDaysRemaining(a.deadline) - computeDaysRemaining(b.deadline);
  });

  const vacancy = sorted[0];
  const application = appByVacancy.get(vacancy.id) || null;
  const match = evaluateVacancyMatch(vacancy, projects, profile);
  const daysRemaining = computeDaysRemaining(vacancy.deadline);

  return {
    vacancy,
    application,
    match,
    daysRemaining,
  };
}

/**
 * Aggregates recurring skill gaps across all vacancies and merges them with
 * milestone progress in skillRoadmap (synthesizing entries for newly pasted skills).
 *
 * @param {Array<object>} vacancies
 * @param {Array<object>} projects
 * @param {object} skillRoadmap
 */
export function computeSkillRoadmapGaps(vacancies = [], projects = [], skillRoadmap = {}) {
  const vacs = Array.isArray(vacancies) ? vacancies : [];
  const activeProjects = (Array.isArray(projects) ? projects : []).filter(
    (p) => Boolean(p.useInApplications)
  );
  const milestonesByKey = skillRoadmap?.milestonesBySkillKey || {};

  const skillBuckets = new Map();

  vacs.forEach((vacancy) => {
    const allReqs = [
      ...(vacancy.requirements?.required || []),
      ...(vacancy.requirements?.preferred || []),
    ];

    allReqs.forEach((req) => {
      if (req.requiresProfileEducation || req.skillKey === 'cs-degree') return;
      const skillKey = req.skillKey || normalizeToken(req.label);
      const dictEntry = SKILL_DICTIONARY.find((d) => d.skillKey === skillKey);
      const skillName =
        milestonesByKey[skillKey]?.skillName || dictEntry?.skillName || req.label;

      if (!skillBuckets.has(skillKey)) {
        skillBuckets.set(skillKey, {
          skillKey,
          skillName,
          keywords: req.keywords || dictEntry?.keywords || [skillKey],
          impactedMap: new Map(),
        });
      }
      const bucket = skillBuckets.get(skillKey);
      bucket.impactedMap.set(vacancy.id, {
        id: vacancy.id,
        title: vacancy.title,
        company: vacancy.company,
      });
    });
  });

  const results = [];

  skillBuckets.forEach((bucket) => {
    const isCurrentlyEvidenced = activeProjects.some((p) =>
      projectMatchesKeywords(p, bucket.keywords)
    );
    const impactedVacancies = Array.from(bucket.impactedMap.values());
    const existingMilestone = milestonesByKey[bucket.skillKey];

    const milestone = existingMilestone || {
      skillKey: bucket.skillKey,
      skillName: bucket.skillName,
      status: 'not_started',
      steps: [
        {
          id: `${bucket.skillKey}-step-1`,
          title: `Complete a small practice exercise demonstrating ${bucket.skillName}`,
          resourceNote: 'Official documentation & free quickstart tutorials',
          completed: false,
        },
        {
          id: `${bucket.skillKey}-step-2`,
          title: 'Add confirmed file or repository link under Project Evidence',
          resourceNote: 'CareerPilot Project Evidence workflow',
          completed: false,
        },
      ],
    };

    if (!isCurrentlyEvidenced || existingMilestone) {
      results.push({
        skillKey: bucket.skillKey,
        skillName: milestone.skillName || bucket.skillName,
        frequencyCount: impactedVacancies.length,
        impactedVacancies,
        isCurrentlyEvidenced,
        milestone,
      });
    }
  });

  results.sort((a, b) => {
    if (a.isCurrentlyEvidenced !== b.isCurrentlyEvidenced) {
      return a.isCurrentlyEvidenced ? 1 : -1;
    }
    return b.frequencyCount - a.frequencyCount;
  });

  return results;
}

/**
 * Analyzes a recruiter message locally (only surfaced after explicit user consent).
 *
 * @param {string} rawMessage
 * @param {{ senderName?: string, company?: string, roleTitle?: string }} [meta]
 */
export function analyzeRecruiterMessage(rawMessage = '', meta = {}) {
  const text = String(rawMessage || '').trim();
  const lower = normalizeToken(text);

  let workMode = 'Confirm work arrangement';
  if (lower.includes('on-site') || lower.includes('onsite') || lower.includes('office')) {
    workMode = 'On-site (verify campus/commute timing)';
  } else if (lower.includes('hybrid')) {
    workMode = 'Hybrid';
  } else if (lower.includes('remote')) {
    workMode = 'Remote';
  }

  let deadline = 'Reply promptly (check message date)';
  if (lower.includes('48 hour')) deadline = 'Reply within 48 hours';
  else if (lower.includes('24 hour')) deadline = 'Reply within 24 hours';
  else if (lower.includes('friday')) deadline = 'Confirm before Friday';
  else if (lower.includes('tuesday')) deadline = 'Confirm before Tuesday slot';

  const asks = [];
  if (lower.includes('github') || lower.includes('project') || lower.includes('sample') || lower.includes('portfolio')) {
    asks.push('share a confirmed project sample');
  }
  if (lower.includes('available') || lower.includes('slot') || lower.includes('interview') || lower.includes('chat') || lower.includes('call')) {
    asks.push('confirm interview availability');
  }
  const ask =
    asks.length > 0
      ? `Recruiter asks you to ${asks.join(' and ')}.`
      : 'Review recruiter inquiry and confirm your interest and availability.';

  const caution =
    'Verify your university class/exam schedule and only attach confirmed project files before sending.';

  const greetingName = meta.senderName
    ? meta.senderName.split(' ')[0]
    : 'Hiring Team';
  const roleRef = meta.roleTitle ? ` for the ${meta.roleTitle} role` : '';
  const companyRef = meta.company ? ` at ${meta.company}` : '';

  const draftReply = `Assalam-o-Alaikum ${greetingName},\n\nThank you for your message regarding the opportunity${roleRef}${companyRef}. I am interested in moving forward and would be glad to share my confirmed coursework project files (schema.sql and api-routes.js) and coordinate an interview slot that fits your schedule.\n\nPlease let me know what times work best on your end.\n\nBest regards,\nAisha Khan`;

  return {
    summary: {
      ask,
      workMode,
      deadline,
      caution,
    },
    draftReply,
  };
}
