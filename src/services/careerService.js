import { createInitialMockDataset } from '@/data/mockDataset';
import { parseVacancyText } from '@/lib/ccgEngine';
import { SESSION_REFERENCE_DATE, createId } from '@/lib/utils';

/**
 * Fetches the initial Career Context Graph workspace snapshot.
 * Runs cleanly on both Next.js Server Components and Client Components without network calls.
 * @returns {Promise<ReturnType<typeof createInitialMockDataset>>}
 */
export async function getInitialWorkspaceData() {
  return createInitialMockDataset();
}

/**
 * Simulates local CV file extraction without fabricating unverified metrics.
 * @param {{ fileName?: string, sizeLabel?: string, size?: number }} fileMeta
 */
export async function parseUploadedCv(fileMeta = {}) {
  const fileName = fileMeta.fileName || fileMeta.name || 'Aisha-Khan-Updated-CV.pdf';
  const sizeLabel =
    fileMeta.sizeLabel ||
    (typeof fileMeta.size === 'number'
      ? `${Math.max(12, Math.round(fileMeta.size / 1024))} KB`
      : '228 KB');

  return {
    fileName,
    sizeLabel,
    uploadedAt: SESSION_REFERENCE_DATE,
    parseStatus: 'extracted',
  };
}

/**
 * Parses a pasted vacancy description via deterministic CCG rules and builds
 * an initial unapproved draft grounded in existing confirmed project evidence.
 * @param {{
 *   title: string,
 *   company: string,
 *   location?: string,
 *   workMode?: string,
 *   deadline?: string,
 *   source?: string,
 *   rawDescription: string
 * }} input
 * @param {Array<object>} [projects=[]]
 */
export async function parsePastedVacancy(input, projects = []) {
  const vacancy = parseVacancyText(input);
  const activeProjects = (projects || []).filter((p) => p.useInApplications);
  const leadProject = activeProjects[0];

  const evidenceCite = leadProject
    ? `${leadProject.title} (${(leadProject.files || []).map((f) => f.name).join(', ') || 'confirmed project'})`
    : 'confirmed academic project evidence (add details on Project Evidence)';

  const draft = {
    vacancyId: vacancy.id,
    cvDiffs: [
      {
        id: createId('diff'),
        sectionLabel: 'Role-aligned summary',
        currentText: 'Final-year BSc Computer Science student seeking software internship.',
        suggestedText: `Final-year BSc (Hons) Computer Science student (GCUF, Faisalabad) targeting ${vacancy.title} at ${vacancy.company}, backed by ${evidenceCite}.`,
        editedText: null,
        linkedProjectIds: leadProject ? [leadProject.id] : [],
        status: 'in_review',
        approvedAt: null,
      },
    ],
    coverLetter: {
      subject: `Application for ${vacancy.title} — Aisha Khan (BSc CS, GCUF)`,
      body: `Dear ${vacancy.company} Hiring Team,\n\nI am a final-year BSc (Hons) Computer Science student at GCUF, Faisalabad, applying for the ${vacancy.title} role (${vacancy.workMode}, ${vacancy.location}).\n\nMy coursework and capstone work include ${evidenceCite}. Where this role requests additional skills not yet in my confirmed portfolio, I am actively building verifiable practice evidence rather than overstating experience.\n\nThank you for considering my application.\n\nSincerely,\nAisha Khan`,
      editedBody: null,
      status: 'in_review',
      approvedAt: null,
      linkedProjectIds: leadProject ? [leadProject.id] : [],
    },
    exportHistory: [],
  };

  return { vacancy, draft };
}

/**
 * Builds a clean Markdown/TXT export from confirmed or edited draft content
 * and triggers a non-blocking client Blob file download.
 * Never uses window.alert, window.confirm, or window.print.
 *
 * @param {{
 *   vacancy: object,
 *   draft: object,
 *   type: 'cv' | 'cover-letter',
 *   profile?: object,
 *   projects?: Array<object>
 * }} params
 */
export async function exportDraftDocument({
  vacancy,
  draft,
  type = 'cv',
  profile = {},
  projects = [],
}) {
  const safeCompany = (vacancy?.company || 'Employer')
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '');
  const isCover = type === 'cover-letter';
  const fileName = isCover
    ? `Aisha-Khan-${safeCompany}-Cover-Letter.txt`
    : `Aisha-Khan-${safeCompany}-CV-Revision.txt`;

  const activeProjects = (projects || []).filter((p) => p.useInApplications);
  const evidenceLines = activeProjects.map(
    (p) =>
      `- ${p.title} (${p.confirmedDate}): ${p.verifiableResult} [Files: ${(p.files || [])
        .map((f) => f.name)
        .join(', ')}]`
  );

  let content = '';
  if (isCover) {
    const body = draft?.coverLetter?.editedBody || draft?.coverLetter?.body || '';
    content = [
      `Subject: ${draft?.coverLetter?.subject || `Application for ${vacancy?.title || 'Internship'}`}`,
      `Candidate: ${profile.fullName || 'Aisha Khan'} (${profile.degree || 'BSc Computer Science'}, ${profile.institution || 'GCUF, Faisalabad'})`,
      `Status: ${draft?.coverLetter?.status || 'in_review'}`,
      '',
      body,
      '',
      '--- Cited Project Evidence ---',
      ...evidenceLines,
    ].join('\n');
  } else {
    const diffBlocks = (draft?.cvDiffs || []).map((diff) => {
      const text = diff.editedText || diff.suggestedText;
      return `[${diff.sectionLabel}] (${diff.status})\n${text}`;
    });
    content = [
      `${profile.fullName || 'Aisha Khan'} — ${profile.headline || 'Final-Year BSc CS Student'}`,
      `${profile.institution || 'GCUF, Faisalabad'} · ${profile.location || 'Faisalabad, Pakistan'}`,
      `Target Role: ${vacancy?.title || ''} at ${vacancy?.company || ''}`,
      '',
      '--- Confirmed / Reviewed CV Sections ---',
      ...diffBlocks,
      '',
      '--- Supporting Project Evidence ---',
      ...evidenceLines,
    ].join('\n\n');
  }

  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return {
    id: createId('exp'),
    type: isCover ? 'cover-letter' : 'cv',
    fileName,
    exportedAt: new Date().toISOString(),
    content,
  };
}

/**
 * Submits an institutional cohort inquiry locally.
 * @param {{ institution: string, contactEmail: string }} payload
 */
export async function submitCohortInquiry(payload = {}) {
  const institution = String(payload.institution || '').trim();
  const contactEmail = String(payload.contactEmail || '').trim();

  if (!institution || !contactEmail) {
    throw new Error('Institution name and contact email are required.');
  }

  return {
    submitted: true,
    institution,
    contactEmail,
    submittedAt: new Date().toISOString(),
    referenceCode: createId('cohort').toUpperCase(),
  };
}
