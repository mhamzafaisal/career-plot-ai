import test, { after, beforeEach, describe } from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

// Register an ESM loader hook so @/* resolves to ./src/* and Next/Clerk server
// modules can be tested deterministically in pure Node without a dev server.
const loaderSource = `
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const rootDir = ${JSON.stringify(ROOT_DIR)};

export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith('@/')) {
    const relPath = specifier.slice(2);
    const fullPath = path.join(rootDir, 'src', relPath);
    const withExt =
      fullPath.endsWith('.js') || fullPath.endsWith('.mjs')
        ? fullPath
        : fullPath + '.js';
    return { shortCircuit: true, url: pathToFileURL(withExt).href };
  }
  if (specifier === 'next/server') {
    return { shortCircuit: true, url: 'mock:next-server' };
  }
  if (specifier === '@clerk/nextjs/server') {
    return { shortCircuit: true, url: 'mock:clerk-server' };
  }
  return nextResolve(specifier, context);
}

export async function load(url, context, nextLoad) {
  if (url === 'mock:next-server') {
    return {
      shortCircuit: true,
      format: 'module',
      source: \`
        export const NextResponse = {
          next: () => ({ type: 'next-response-next' }),
        };
      \`,
    };
  }
  if (url === 'mock:clerk-server') {
    return {
      shortCircuit: true,
      format: 'module',
      source: \`
        export function clerkMiddleware() {
          return (req, event) => ({ type: 'clerk-middleware', req, event });
        }
      \`,
    };
  }
  return nextLoad(url, context);
}
`;

register(
  `data:text/javascript;base64,${Buffer.from(loaderSource).toString('base64')}`
);

// Install a deterministic in-memory localStorage mock before importing store
const storageMap = new Map();
const previousWindow = globalThis.window;

globalThis.window = {
  localStorage: {
    getItem: (key) => (storageMap.has(key) ? storageMap.get(key) : null),
    setItem: (key, val) => storageMap.set(key, String(val)),
    removeItem: (key) => storageMap.delete(key),
    clear: () => storageMap.clear(),
  },
};

after(() => {
  if (previousWindow === undefined) {
    delete globalThis.window;
  } else {
    globalThis.window = previousWindow;
  }
});

const ccgEngine = await import(
  pathToFileURL(path.join(ROOT_DIR, 'src/lib/ccgEngine.js')).href
);
const auth = await import(
  pathToFileURL(path.join(ROOT_DIR, 'src/lib/auth.js')).href
);
const middlewareMod = await import(
  pathToFileURL(path.join(ROOT_DIR, 'src/middleware.js')).href
);
const careerService = await import(
  pathToFileURL(path.join(ROOT_DIR, 'src/services/careerService.js')).href
);
const { createInitialMockDataset } = await import(
  pathToFileURL(path.join(ROOT_DIR, 'src/data/mockDataset.js')).href
);
const { useCareerStore } = await import(
  pathToFileURL(path.join(ROOT_DIR, 'src/store/useCareerStore.js')).href
);

describe('CareerPilot AI — ccgEngine.js', () => {
  test('evaluateVacancyMatch returns explainable coverage without probability fields', () => {
    const dataset = createInitialMockDataset();
    const loomline = dataset.vacancies.find((v) => v.id === 'vac-loomline');

    const unconfirmedMatch = ccgEngine.evaluateVacancyMatch(
      loomline,
      dataset.projects,
      dataset.profile
    );
    assert.equal(unconfirmedMatch.evidencedCount, 3);
    assert.equal(unconfirmedMatch.totalRequired, 5);
    assert.equal(
      unconfirmedMatch.summaryLabel,
      '3 of 5 requirements evidenced'
    );
    assert.equal('scorePercent' in unconfirmedMatch, false);
    assert.equal('hiringProbability' in unconfirmedMatch, false);

    const eduUnconfirmed = unconfirmedMatch.requiredChecks.find(
      (c) => c.skillKey === 'cs-degree'
    );
    assert.equal(eduUnconfirmed.status, 'gap');

    const confirmedProfile = { ...dataset.profile, confirmed: true };
    const confirmedMatch = ccgEngine.evaluateVacancyMatch(
      loomline,
      dataset.projects,
      confirmedProfile
    );
    assert.equal(confirmedMatch.evidencedCount, 4);
    assert.equal(
      confirmedMatch.summaryLabel,
      '4 of 5 requirements evidenced'
    );
  });

  test('evaluateVacancyMatch avoids substring collisions (Java/JS, C/CSS, SQL/MySQL/NoSQL)', () => {
    const javaProject = [
      {
        id: 'p-java',
        title: 'Java Desktop Tool',
        summary: 'Core Java OOP',
        personalContribution: 'Built with Java Swing',
        tools: ['Java'],
        skillTags: ['java'],
        useInApplications: true,
        files: [],
      },
    ];
    const jsVacancy = {
      id: 'v-js',
      requirements: {
        required: [
          {
            id: 'r1',
            label: 'JavaScript',
            keywords: ['javascript', 'js'],
            skillKey: 'javascript',
          },
        ],
        preferred: [],
      },
    };
    assert.equal(
      ccgEngine.evaluateVacancyMatch(jsVacancy, javaProject, {}).evidencedCount,
      0
    );

    const cssProject = [
      {
        id: 'p-css',
        title: 'CSS Layout Showcase',
        summary: 'Responsive CSS Grid',
        personalContribution: 'Styled with CSS',
        tools: ['CSS'],
        skillTags: ['css'],
        useInApplications: true,
        files: [],
      },
    ];
    const cVacancy = {
      id: 'v-c',
      requirements: {
        required: [
          { id: 'r1', label: 'C Language', keywords: ['c'], skillKey: 'c-lang' },
        ],
        preferred: [],
      },
    };
    assert.equal(
      ccgEngine.evaluateVacancyMatch(cVacancy, cssProject, {}).evidencedCount,
      0
    );

    const nosqlAndMysqlProjects = [
      {
        id: 'p-mysql',
        title: 'MySQL Store',
        summary: 'MySQL',
        personalContribution: 'MySQL tables',
        tools: ['MySQL'],
        skillTags: ['mysql'],
        useInApplications: true,
        files: [],
      },
      {
        id: 'p-nosql',
        title: 'NoSQL Store',
        summary: 'NoSQL',
        personalContribution: 'NoSQL docs',
        tools: ['NoSQL'],
        skillTags: ['nosql'],
        useInApplications: true,
        files: [],
      },
    ];
    const strictSqlVacancy = {
      id: 'v-sql',
      requirements: {
        required: [
          { id: 'r1', label: 'SQL', keywords: ['sql'], skillKey: 'sql' },
        ],
        preferred: [],
      },
    };
    assert.equal(
      ccgEngine.evaluateVacancyMatch(
        strictSqlVacancy,
        nosqlAndMysqlProjects,
        {}
      ).evidencedCount,
      0
    );
  });

  test('evaluateVacancyMatch flags inactive matching projects in gapPrompt', () => {
    const dataset = createInitialMockDataset();
    const lyallpur = dataset.vacancies.find((v) => v.id === 'vac-lyallpur-qa');
    const match = ccgEngine.evaluateVacancyMatch(
      lyallpur,
      dataset.projects,
      dataset.profile
    );
    const pythonCheck = match.requiredChecks.find((c) => c.skillKey === 'python');
    assert.equal(pythonCheck.status, 'gap');
    assert.match(pythonCheck.gapPrompt, /Use in applications/i);
  });

  test('parseVacancyText handles empty/minimal input, restricted-site text, and exotic skills', () => {
    const emptyParsed = ccgEngine.parseVacancyText({
      title: '',
      company: '',
      rawDescription: '   ',
    });
    assert.equal(emptyParsed.title, 'Software Engineering Intern');
    assert.equal(emptyParsed.company, 'Partner Employer');
    assert.ok(emptyParsed.requirements.required.length >= 2);
    assert.match(emptyParsed.sourceSummary, /no automated scraping/i);

    const restrictedMention = ccgEngine.parseVacancyText({
      title: 'Backend Intern',
      company: 'TestCo',
      rawDescription:
        'Copied from https://www.linkedin.com/jobs/view/bad%url and htp://[malformed. Requires PostgreSQL and REST APIs. Preferred: Docker.',
    });
    assert.match(restrictedMention.sourceSummary, /no automated scraping/i);
    assert.ok(
      restrictedMention.requirements.required.some((r) => r.skillKey === 'sql')
    );
    assert.ok(
      restrictedMention.requirements.required.some(
        (r) => r.skillKey === 'rest-apis'
      )
    );
    assert.ok(
      restrictedMention.requirements.preferred.some(
        (p) => p.skillKey === 'docker'
      )
    );

    const exotic = ccgEngine.parseVacancyText({
      title: 'Platform Intern',
      company: 'CloudCo',
      rawDescription:
        'Required: TypeScript, PyTest, SQL, GraphQL, and CI/CD pipelines. Preferred: Docker containers.',
    });
    assert.ok(
      exotic.requirements.required.some((r) => r.skillKey === 'typescript')
    );
    assert.ok(
      exotic.requirements.required.some(
        (r) => r.skillKey === 'automated-testing'
      )
    );
    assert.ok(
      exotic.requirements.required.some((r) => r.skillKey === 'graphql')
    );
    assert.ok(
      exotic.requirements.required.some((r) => r.skillKey === 'ci-cd')
    );
    assert.ok(
      exotic.requirements.preferred.some((p) => p.skillKey === 'docker')
    );
  });

  test('parseVacancyText keeps inline "(PostgreSQL preferred)" inside required instead of splitting prematurely', () => {
    const dataset = createInitialMockDataset();
    const loomline = dataset.vacancies.find((v) => v.id === 'vac-loomline');
    const reparsed = ccgEngine.parseVacancyText({
      title: loomline.title,
      company: loomline.company,
      rawDescription: loomline.rawDescription,
    });

    const reqKeys = reparsed.requirements.required.map((r) => r.skillKey);
    const prefKeys = reparsed.requirements.preferred.map((p) => p.skillKey);

    assert.ok(reqKeys.includes('sql'));
    assert.ok(reqKeys.includes('javascript'));
    assert.ok(reqKeys.includes('rest-apis'));
    assert.ok(reqKeys.includes('git'));
    assert.ok(reqKeys.includes('cs-degree'));
    assert.ok(reqKeys.includes('automated-testing'));
    assert.ok(prefKeys.includes('python'));
    assert.ok(prefKeys.includes('docker'));
    assert.equal(prefKeys.includes('javascript'), false);
    assert.equal(prefKeys.includes('rest-apis'), false);
  });

  test('computeSkillRoadmapGaps synthesizes dynamic gaps for newly pasted skills', () => {
    const dataset = createInitialMockDataset();
    const customVacancy = {
      id: 'vac-custom-ts',
      title: 'TypeScript Intern',
      company: 'Faisalabad Labs',
      requirements: {
        required: [
          {
            id: 'req-ts',
            label: 'Type-safe JavaScript / TypeScript basics',
            keywords: ['typescript', 'ts'],
            skillKey: 'typescript',
          },
          {
            id: 'req-gql',
            label: 'GraphQL API schemas',
            keywords: ['graphql'],
            skillKey: 'graphql',
          },
        ],
        preferred: [],
      },
    };

    const gaps = ccgEngine.computeSkillRoadmapGaps(
      [customVacancy, ...dataset.vacancies],
      dataset.projects,
      dataset.skillRoadmap
    );

    const tsGap = gaps.find((g) => g.skillKey === 'typescript');
    const gqlGap = gaps.find((g) => g.skillKey === 'graphql');

    assert.ok(tsGap);
    assert.equal(tsGap.isCurrentlyEvidenced, false);
    assert.equal(tsGap.milestone.status, 'not_started');
    assert.equal(tsGap.milestone.steps.length, 2);

    assert.ok(gqlGap);
    assert.equal(gqlGap.skillName, 'GraphQL API schemas');
    assert.equal(gqlGap.milestone.status, 'not_started');
  });

  test('evaluateInterviewAnswer, computeWorkspaceKpis, getNextDeadlineSpotlight, and analyzeRecruiterMessage behave deterministically', () => {
    const dataset = createInitialMockDataset();
    const activeProjects = dataset.projects.filter((p) => p.useInApplications);
    const q1 = dataset.interview.questions[0];

    const weakEval = ccgEngine.evaluateInterviewAnswer(
      q1,
      'I fixed a query.',
      activeProjects
    );
    assert.equal(
      weakEval.checks.every((c) => !c.met),
      true
    );

    const strongEval = ccgEngine.evaluateInterviewAnswer(
      q1,
      q1.practiceAnswer,
      activeProjects
    );
    assert.equal(
      strongEval.checks.every((c) => c.met),
      true
    );

    const kpis = ccgEngine.computeWorkspaceKpis(
      dataset.applications,
      dataset.vacancies,
      dataset.drafts
    );
    assert.equal(kpis.activeApplications, 4);
    assert.equal(kpis.scheduledInterviews, 1);
    assert.equal(kpis.draftsInReview, 2);

    const spotlight = ccgEngine.getNextDeadlineSpotlight(
      dataset.vacancies,
      dataset.applications,
      dataset.projects,
      dataset.profile
    );
    assert.equal(spotlight.vacancy.id, 'vac-loomline');
    assert.equal(spotlight.daysRemaining, 21);

    const msgAnalysis = ccgEngine.analyzeRecruiterMessage(
      'Hi Aisha, could you share your GitHub project sample and confirm availability for a hybrid interview within 48 hours?',
      { senderName: 'Sara Ali', company: 'TechCo', roleTitle: 'Web Intern' }
    );
    assert.equal(msgAnalysis.summary.workMode, 'Hybrid');
    assert.equal(msgAnalysis.summary.deadline, 'Reply within 48 hours');
    assert.match(msgAnalysis.draftReply, /Assalam-o-Alaikum Sara/);
  });
});

describe('CareerPilot AI — useCareerStore.js gates, propagation & hydration', () => {
  beforeEach(() => {
    storageMap.clear();
    useCareerStore.getState().resetToDemo();
  });

  test('fresh empty localStorage rehydrate() + hydrateFromServer(customData) hydrates cleanly without clobbering persisted edits', async () => {
    // Simulate a clean first visit (empty localStorage, unhydrated store)
    storageMap.clear();
    useCareerStore.setState({
      ...createInitialMockDataset(),
      _hasHydrated: false,
      _hasUserMutated: false,
      _hasPersistedStorage: false,
    });
    storageMap.clear();

    await useCareerStore.persist.rehydrate();
    const afterEmptyRehydrate = useCareerStore.getState();
    assert.equal(afterEmptyRehydrate._hasHydrated, true);
    assert.equal(afterEmptyRehydrate._hasPersistedStorage, false);
    assert.equal(afterEmptyRehydrate._hasUserMutated, false);

    const customServerData = createInitialMockDataset();
    customServerData.profile.fullName = 'Server Hydrated Student';
    customServerData.profile.headline = 'Server Supplied Headline';

    useCareerStore.getState().hydrateFromServer(customServerData);
    assert.equal(
      useCareerStore.getState().profile.fullName,
      'Server Hydrated Student'
    );
    assert.equal(
      useCareerStore.getState().profile.headline,
      'Server Supplied Headline'
    );
  });

  test('persisted localStorage edits survive rehydrate() and are not overwritten by hydrateFromServer()', async () => {
    const seed = createInitialMockDataset();
    const persistedPayload = {
      state: {
        ...seed,
        profile: {
          ...seed.profile,
          confirmed: true,
          confirmedAt: '2026-03-15T10:00:00Z',
          fullName: 'Aisha Khan Verified',
        },
        _hasUserMutated: true,
      },
      version: 0,
    };
    storageMap.set('careerpilot-ccg-v1', JSON.stringify(persistedPayload));

    await useCareerStore.persist.rehydrate();
    const afterRehydrate = useCareerStore.getState();
    assert.equal(afterRehydrate._hasHydrated, true);
    assert.equal(afterRehydrate._hasUserMutated, true);
    assert.equal(afterRehydrate.profile.confirmed, true);
    assert.equal(afterRehydrate.profile.fullName, 'Aisha Khan Verified');

    // Attempt server hydration with default unconfirmed initialData
    useCareerStore.getState().hydrateFromServer(createInitialMockDataset());
    const afterServerHydrate = useCareerStore.getState();
    assert.equal(afterServerHydrate.profile.confirmed, true);
    assert.equal(afterServerHydrate.profile.fullName, 'Aisha Khan Verified');
  });

  test('Human-in-the-loop gate: addApplication rejects unconfirmed applied stage and moveApplicationStage blocks unconfirmed applied move', () => {
    const initialCount = useCareerStore.getState().applications.length;
    const rejected = useCareerStore.getState().addApplication({
      vacancyId: 'vac-loomline',
      stage: 'applied',
      externalSubmissionConfirmed: false,
    });
    assert.ok(rejected?.error);
    assert.equal(useCareerStore.getState().applications.length, initialCount);

    const accepted = useCareerStore.getState().addApplication({
      vacancyId: 'vac-loomline',
      stage: 'applied',
      externalSubmissionConfirmed: true,
    });
    assert.equal(accepted?.ok, true);
    assert.equal(accepted?.application?.stage, 'applied');
    assert.equal(accepted?.application?.externalSubmissionConfirmed, true);

    useCareerStore.getState().moveApplicationStage('app-loomline', 'applied', false);
    const blocked = useCareerStore
      .getState()
      .applications.find((a) => a.id === 'app-loomline');
    assert.equal(blocked.stage, 'preparing');
    assert.equal(blocked.externalSubmissionConfirmed, false);

    useCareerStore.getState().moveApplicationStage('app-loomline', 'applied', true);
    const confirmed = useCareerStore
      .getState()
      .applications.find((a) => a.id === 'app-loomline');
    assert.equal(confirmed.stage, 'applied');
    assert.equal(confirmed.externalSubmissionConfirmed, true);
    assert.equal(
      useCareerStore.getState().governance.auditLog[0].actionType,
      'EXTERNAL_SUBMISSION_CONFIRMED'
    );
  });

  test('Human-in-the-loop gate: approveMessageReply rejects unconsented messages and markMessageReplySent fails before approveMessageReply', () => {
    // msg-1 starts as awaiting_consent with consentToAnalyze: false
    const unconsentedApprove = useCareerStore
      .getState()
      .approveMessageReply('msg-1');
    assert.ok(unconsentedApprove?.error);
    assert.equal(
      useCareerStore
        .getState()
        .recruiterMessages.find((m) => m.id === 'msg-1').replyStatus,
      'awaiting_consent'
    );

    useCareerStore.getState().markMessageReplySent('msg-1');
    useCareerStore.getState().markMessageReplySent('msg-1');
    assert.equal(
      useCareerStore
        .getState()
        .recruiterMessages.find((m) => m.id === 'msg-1').replyStatus,
      'awaiting_consent'
    );

    // msg-2 starts as draft_ready (consent granted, not yet approved)
    useCareerStore.getState().markMessageReplySent('msg-2');
    assert.equal(
      useCareerStore
        .getState()
        .recruiterMessages.find((m) => m.id === 'msg-2').replyStatus,
      'draft_ready'
    );

    // Approve then mark sent
    useCareerStore.getState().grantMessageConsent('msg-1');
    useCareerStore.getState().approveMessageReply('msg-1');
    assert.equal(
      useCareerStore
        .getState()
        .recruiterMessages.find((m) => m.id === 'msg-1').replyStatus,
      'approved'
    );
    useCareerStore.getState().markMessageReplySent('msg-1');
    assert.equal(
      useCareerStore
        .getState()
        .recruiterMessages.find((m) => m.id === 'msg-1').replyStatus,
      'sent_confirmed'
    );
  });

  test('Human-in-the-loop gate: replaceCvFile resets profile.confirmed and confirmedAt', () => {
    useCareerStore.getState().confirmProfileDetails();
    assert.equal(useCareerStore.getState().profile.confirmed, true);
    assert.ok(useCareerStore.getState().profile.confirmedAt);

    useCareerStore.getState().replaceCvFile({ fileName: 'Aisha-V2.pdf' });
    const profile = useCareerStore.getState().profile;
    assert.equal(profile.cvFile.fileName, 'Aisha-V2.pdf');
    assert.equal(profile.confirmed, false);
    assert.equal(profile.confirmedAt, null);
  });

  test('Human-in-the-loop gate: editCvDiff and editCoverLetter clear approvedAt and require re-approval', () => {
    useCareerStore.getState().approveCvDiff('vac-loomline', 'diff-proj-1');
    let diff = useCareerStore
      .getState()
      .drafts['vac-loomline'].cvDiffs.find((d) => d.id === 'diff-proj-1');
    assert.equal(diff.status, 'approved');
    assert.ok(diff.approvedAt);

    useCareerStore
      .getState()
      .editCvDiff('vac-loomline', 'diff-proj-1', 'Updated wording');
    diff = useCareerStore
      .getState()
      .drafts['vac-loomline'].cvDiffs.find((d) => d.id === 'diff-proj-1');
    assert.equal(diff.status, 'edited');
    assert.equal(diff.approvedAt, null);

    useCareerStore.getState().approveCoverLetter('vac-loomline');
    let cl = useCareerStore.getState().drafts['vac-loomline'].coverLetter;
    assert.equal(cl.status, 'approved');
    assert.ok(cl.approvedAt);

    useCareerStore.getState().editCoverLetter('vac-loomline', 'Edited letter body');
    cl = useCareerStore.getState().drafts['vac-loomline'].coverLetter;
    assert.equal(cl.status, 'edited');
    assert.equal(cl.approvedAt, null);
  });

  test('Cross-screen propagation: addPastedVacancy & toggleRoadmapStep with synthesized milestone', () => {
    const vac = useCareerStore.getState().addPastedVacancy({
      title: 'TypeScript UI Intern',
      company: 'Faisalabad Digital',
      rawDescription: 'Required: TypeScript and React.',
    });

    const stateAfterPaste = useCareerStore.getState();
    assert.ok(stateAfterPaste.vacancies.some((v) => v.id === vac.id));
    assert.ok(stateAfterPaste.drafts[vac.id]);
    assert.ok(stateAfterPaste.applications.some((a) => a.vacancyId === vac.id));

    const gaps = ccgEngine.computeSkillRoadmapGaps(
      stateAfterPaste.vacancies,
      stateAfterPaste.projects,
      stateAfterPaste.skillRoadmap
    );
    const tsGap = gaps.find((g) => g.skillKey === 'typescript');
    assert.ok(tsGap);

    useCareerStore
      .getState()
      .toggleRoadmapStep('typescript', tsGap.milestone.steps[0].id, tsGap.milestone);
    assert.equal(
      useCareerStore.getState().skillRoadmap.milestonesBySkillKey.typescript
        .status,
      'in_progress'
    );

    useCareerStore
      .getState()
      .toggleRoadmapStep('typescript', tsGap.milestone.steps[1].id, tsGap.milestone);
    assert.equal(
      useCareerStore.getState().skillRoadmap.milestonesBySkillKey.typescript
        .status,
      'completed'
    );
  });

  test('2-argument toggleRoadmapStep(skillKey, stepId) works on dynamically synthesized skill gaps (e.g. graphql)', () => {
    useCareerStore.getState().addPastedVacancy({
      title: 'GraphQL API Intern',
      company: 'Lyallpur Graph Systems',
      rawDescription: 'Required: GraphQL schemas and CI/CD pipelines.',
    });

    const stateAfterPaste = useCareerStore.getState();
    const gaps = ccgEngine.computeSkillRoadmapGaps(
      stateAfterPaste.vacancies,
      stateAfterPaste.projects,
      stateAfterPaste.skillRoadmap
    );
    const gqlGap = gaps.find((g) => g.skillKey === 'graphql');
    assert.ok(gqlGap);
    assert.equal(
      stateAfterPaste.skillRoadmap.milestonesBySkillKey.graphql,
      undefined
    );

    // Invoke with only 2 arguments (no fallbackMilestone)
    useCareerStore
      .getState()
      .toggleRoadmapStep('graphql', gqlGap.milestone.steps[0].id);
    assert.equal(
      useCareerStore.getState().skillRoadmap.milestonesBySkillKey.graphql
        .status,
      'in_progress'
    );

    useCareerStore
      .getState()
      .toggleRoadmapStep('graphql', gqlGap.milestone.steps[1].id);
    assert.equal(
      useCareerStore.getState().skillRoadmap.milestonesBySkillKey.graphql
        .status,
      'completed'
    );

    useCareerStore
      .getState()
      .toggleRoadmapStep('graphql', gqlGap.milestone.steps[0].id);
    assert.equal(
      useCareerStore.getState().skillRoadmap.milestonesBySkillKey.graphql
        .status,
      'in_progress'
    );
  });
});

describe('CareerPilot AI — careerService.js', () => {
  test('getInitialWorkspaceData, parseUploadedCv, parsePastedVacancy, exportDraftDocument, and submitCohortInquiry', async () => {
    const initial = await careerService.getInitialWorkspaceData();
    assert.equal(initial.profile.fullName, 'Aisha Khan');
    assert.equal(initial.vacancies.length, 4);

    const parsedCv = await careerService.parseUploadedCv({
      name: 'New-CV.pdf',
      size: 102400,
    });
    assert.equal(parsedCv.fileName, 'New-CV.pdf');
    assert.equal(parsedCv.sizeLabel, '100 KB');
    assert.equal(parsedCv.parseStatus, 'extracted');

    const { vacancy, draft } = await careerService.parsePastedVacancy(
      {
        title: 'Data Intern',
        company: 'Canal Tech',
        rawDescription: 'Required: SQL and Python.',
      },
      initial.projects
    );
    assert.equal(draft.vacancyId, vacancy.id);
    assert.equal(draft.coverLetter.status, 'in_review');

    const cvExport = await careerService.exportDraftDocument({
      vacancy: initial.vacancies[0],
      draft: initial.drafts['vac-loomline'],
      type: 'cv',
      profile: initial.profile,
      projects: initial.projects,
    });
    assert.match(cvExport.fileName, /Loomline-Software-CV-Revision\.txt$/);
    assert.match(cvExport.content, /Retail Inventory & Stock Ledger System/);

    const coverExport = await careerService.exportDraftDocument({
      vacancy: initial.vacancies[0],
      draft: initial.drafts['vac-loomline'],
      type: 'cover-letter',
      profile: initial.profile,
      projects: initial.projects,
    });
    assert.match(
      coverExport.fileName,
      /Loomline-Software-Cover-Letter\.txt$/
    );

    await assert.rejects(
      () => careerService.submitCohortInquiry({ institution: '', contactEmail: '' }),
      /required/i
    );
    const cohortOk = await careerService.submitCohortInquiry({
      institution: 'GCUF',
      contactEmail: 'placement@gcuf.edu.pk',
    });
    assert.equal(cohortOk.submitted, true);
    assert.ok(cohortOk.referenceCode.startsWith('COHORT-'));
  });
});

describe('CareerPilot AI — auth.js & middleware.js', () => {
  const originalPk = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  const originalSk = process.env.CLERK_SECRET_KEY;

  after(() => {
    if (originalPk === undefined) {
      delete process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
    } else {
      process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = originalPk;
    }
    if (originalSk === undefined) {
      delete process.env.CLERK_SECRET_KEY;
    } else {
      process.env.CLERK_SECRET_KEY = originalSk;
    }
  });

  test('hasClerkServerKeys() and middleware handle unset, placeholder, invalid, and valid keys', () => {
    delete process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
    delete process.env.CLERK_SECRET_KEY;
    assert.equal(auth.hasClerkServerKeys(), false);
    assert.equal(middlewareMod.default({}, {}).type, 'next-response-next');

    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = 'pk_test_REPLACE_ME';
    process.env.CLERK_SECRET_KEY = 'sk_test_REPLACE_ME';
    assert.equal(auth.hasClerkServerKeys(), false);
    assert.equal(middlewareMod.default({}, {}).type, 'next-response-next');

    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = 'invalid_pk_123';
    process.env.CLERK_SECRET_KEY = 'invalid_sk_456';
    assert.equal(auth.hasClerkServerKeys(), false);
    assert.equal(middlewareMod.default({}, {}).type, 'next-response-next');

    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = 'sk_test_wrong_side';
    process.env.CLERK_SECRET_KEY = 'pk_test_wrong_side';
    assert.equal(auth.hasClerkServerKeys(), false);
    assert.equal(middlewareMod.default({}, {}).type, 'next-response-next');

    // Short placeholder keys (length <= 10) must be rejected
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = 'pk_';
    process.env.CLERK_SECRET_KEY = 'sk_';
    assert.equal(auth.hasClerkServerKeys(), false);
    assert.equal(middlewareMod.default({}, {}).type, 'next-response-next');

    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = 'pk_short';
    process.env.CLERK_SECRET_KEY = 'sk_short';
    assert.equal(auth.hasClerkServerKeys(), false);
    assert.equal(middlewareMod.default({}, {}).type, 'next-response-next');

    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = 'pk_test_valid_demo_key_123';
    process.env.CLERK_SECRET_KEY = 'sk_test_valid_demo_key_456';
    assert.equal(auth.hasClerkServerKeys(), true);
    assert.equal(middlewareMod.default({}, {}).type, 'clerk-middleware');
  });

  test('DEMO_PERSONA_USER exposes Aisha Khan demo defaults', () => {
    assert.equal(auth.DEMO_PERSONA_USER.name, 'Aisha Khan');
    assert.equal(auth.DEMO_PERSONA_USER.initials, 'AK');
  });
});
