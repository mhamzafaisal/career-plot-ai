'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createInitialMockDataset } from '@/data/mockDataset';
import {
  analyzeRecruiterMessage,
  computeSkillRoadmapGaps,
  parseVacancyText,
} from '@/lib/ccgEngine';
import { SESSION_REFERENCE_DATE, createId } from '@/lib/utils';

const STORAGE_KEY = 'careerpilot-ccg-v1';

let hadPersistedOnRehydrate = false;

const browserStorage = {
  getItem: (name) => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(name);
      hadPersistedOnRehydrate = Boolean(raw);
      return raw;
    } catch {
      hadPersistedOnRehydrate = false;
      return null;
    }
  },
  setItem: (name, value) => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(name, value);
    } catch {
      // ignore storage quota errors
    }
  },
  removeItem: (name) => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(name);
    } catch {
      // ignore
    }
  },
};

function appendAuditEntry(governance, actionType, targetLabel, details) {
  const entry = {
    id: createId('log'),
    timestamp: new Date().toISOString(),
    actionType,
    targetLabel,
    details,
  };
  const existing = governance?.auditLog || [];
  return {
    ...governance,
    auditLog: [entry, ...existing].slice(0, 50),
  };
}

function buildInitialDraftForVacancy(vacancy, projects = []) {
  const activeProjects = (projects || []).filter((p) => p.useInApplications);
  const lead = activeProjects[0];
  const evidenceNote = lead
    ? `${lead.title} (${(lead.files || []).map((f) => f.name).join(', ') || 'confirmed project'})`
    : 'confirmed academic project evidence';

  return {
    vacancyId: vacancy.id,
    cvDiffs: [
      {
        id: createId('diff'),
        sectionLabel: 'Role-aligned summary',
        currentText: 'Final-year BSc Computer Science student seeking software internship.',
        suggestedText: `Final-year BSc (Hons) Computer Science student (GCUF, Faisalabad) targeting ${vacancy.title} at ${vacancy.company}, supported by ${evidenceNote}.`,
        editedText: null,
        linkedProjectIds: lead ? [lead.id] : [],
        status: 'in_review',
        approvedAt: null,
      },
    ],
    coverLetter: {
      subject: `Application for ${vacancy.title} — Aisha Khan (BSc CS, GCUF)`,
      body: `Dear ${vacancy.company} Hiring Team,\n\nI am applying for the ${vacancy.title} position (${vacancy.workMode}, ${vacancy.location}). My confirmed coursework includes ${evidenceNote}.\n\nI welcome the chance to discuss my verified project work and share honest context on the skills I am actively building.\n\nSincerely,\nAisha Khan`,
      editedBody: null,
      status: 'in_review',
      approvedAt: null,
      linkedProjectIds: lead ? [lead.id] : [],
    },
    exportHistory: [],
  };
}

function computeMilestoneStatus(steps = []) {
  if (steps.length === 0) return 'not_started';
  const done = steps.filter((s) => s.completed).length;
  if (done === 0) return 'not_started';
  if (done === steps.length) return 'completed';
  return 'in_progress';
}

const initialSeed = createInitialMockDataset();

export const useCareerStore = create(
  persist(
    (set, get) => ({
      ...initialSeed,

      // Hydration & mutation tracking
      _hasHydrated: false,
      _hasUserMutated: false,
      _hasPersistedStorage: false,

      // Shell modal states
      isPasteVacancyOpen: false,
      isGovernanceOpen: false,

      setPasteVacancyOpen: (open) => set({ isPasteVacancyOpen: Boolean(open) }),
      setGovernanceOpen: (open) => set({ isGovernanceOpen: Boolean(open) }),

      setHasHydrated: (val, hasPersistedStorage = hadPersistedOnRehydrate) =>
        set({
          _hasHydrated: Boolean(val),
          _hasPersistedStorage: Boolean(hasPersistedStorage),
        }),

      hydrateFromServer: (initialData) => {
        if (!initialData) return;
        const state = get();
        if (
          !state._hasHydrated ||
          state._hasUserMutated ||
          state._hasPersistedStorage
        ) {
          return;
        }
        set({
          profile: initialData.profile || state.profile,
          projects: initialData.projects || state.projects,
          vacancies: initialData.vacancies || state.vacancies,
          drafts: initialData.drafts || state.drafts,
          applications: initialData.applications || state.applications,
          interview: initialData.interview || state.interview,
          skillRoadmap: initialData.skillRoadmap || state.skillRoadmap,
          recruiterMessages: initialData.recruiterMessages || state.recruiterMessages,
          governance: initialData.governance || state.governance,
        });
      },

      resetToDemo: () => {
        const fresh = createInitialMockDataset();
        hadPersistedOnRehydrate = false;
        set({
          ...fresh,
          _hasUserMutated: false,
          _hasPersistedStorage: false,
          isPasteVacancyOpen: false,
          isGovernanceOpen: false,
        });
        if (typeof window !== 'undefined') {
          try {
            window.localStorage.removeItem(STORAGE_KEY);
          } catch {
            // ignore
          }
        }
      },

      // --- CV & Profile Actions ---
      replaceCvFile: (fileMeta = {}) =>
        set((state) => ({
          _hasUserMutated: true,
          profile: {
            ...state.profile,
            cvFile: {
              fileName: fileMeta.fileName || 'Aisha-Khan-Updated-CV.pdf',
              sizeLabel: fileMeta.sizeLabel || '228 KB',
              uploadedAt: fileMeta.uploadedAt || SESSION_REFERENCE_DATE,
              parseStatus: 'extracted',
            },
            confirmed: false,
            confirmedAt: null,
          },
          governance: appendAuditEntry(
            state.governance,
            'CV_REPLACED',
            fileMeta.fileName || 'Aisha-Khan-Updated-CV.pdf',
            'Replaced CV file; profile confirmation reset to pending review.'
          ),
        })),

      updateProfile: (patch = {}) =>
        set((state) => ({
          _hasUserMutated: true,
          profile: {
            ...state.profile,
            ...patch,
          },
        })),

      confirmProfileDetails: () =>
        set((state) => {
          const confirmedAt = new Date().toISOString();
          return {
            _hasUserMutated: true,
            profile: {
              ...state.profile,
              confirmed: true,
              confirmedAt,
            },
            governance: appendAuditEntry(
              state.governance,
              'CV_CONFIRMED',
              state.profile.cvFile?.fileName || 'Aisha-Khan-CV.pdf',
              'User confirmed extracted education and profile details.'
            ),
          };
        }),

      // --- Project Evidence Actions ---
      addProject: (projectInput = {}) =>
        set((state) => {
          const tools = Array.isArray(projectInput.tools)
            ? projectInput.tools
            : String(projectInput.tools || '')
                .split(',')
                .map((t) => t.trim())
                .filter(Boolean);

          const skillTags =
            Array.isArray(projectInput.skillTags) && projectInput.skillTags.length > 0
              ? projectInput.skillTags
              : tools.map((t) => t.toLowerCase());

          const files = Array.isArray(projectInput.files)
            ? projectInput.files
            : projectInput.initialFileName
            ? [
                {
                  id: createId('file'),
                  name: projectInput.initialFileName,
                  kind: 'code',
                  label: 'Supporting Evidence',
                  url: projectInput.initialFileUrl || null,
                },
              ]
            : [];

          const newProject = {
            id: createId('proj'),
            type: projectInput.type || 'ACADEMIC PROJECT',
            title: projectInput.title || 'New Verified Project',
            summary: projectInput.summary || '',
            personalContribution: projectInput.personalContribution || '',
            tools,
            skillTags,
            verifiableResult: projectInput.verifiableResult || '',
            confirmedDate: projectInput.confirmedDate || SESSION_REFERENCE_DATE,
            status: 'Confirmed',
            useInApplications:
              projectInput.useInApplications !== undefined
                ? Boolean(projectInput.useInApplications)
                : true,
            files,
          };

          return {
            _hasUserMutated: true,
            projects: [newProject, ...state.projects],
            governance: appendAuditEntry(
              state.governance,
              'PROJECT_ADDED',
              newProject.title,
              'Added user-verified project evidence.'
            ),
          };
        }),

      updateProject: (projectId, patch = {}) =>
        set((state) => ({
          _hasUserMutated: true,
          projects: state.projects.map((p) => {
            if (p.id !== projectId) return p;
            const nextTools = patch.tools
              ? Array.isArray(patch.tools)
                ? patch.tools
                : String(patch.tools)
                    .split(',')
                    .map((t) => t.trim())
                    .filter(Boolean)
              : p.tools;
            const nextSkillTags = patch.skillTags
              ? patch.skillTags
              : patch.tools
              ? nextTools.map((t) => t.toLowerCase())
              : p.skillTags;
            return {
              ...p,
              ...patch,
              tools: nextTools,
              skillTags: nextSkillTags,
            };
          }),
        })),

      toggleProjectInApplications: (projectId) =>
        set((state) => {
          let toggledTitle = projectId;
          let nextVal = false;
          const projects = state.projects.map((p) => {
            if (p.id !== projectId) return p;
            toggledTitle = p.title;
            nextVal = !p.useInApplications;
            return {
              ...p,
              useInApplications: nextVal,
              status: nextVal ? 'Confirmed' : p.status,
            };
          });
          return {
            _hasUserMutated: true,
            projects,
            governance: appendAuditEntry(
              state.governance,
              'PROJECT_VISIBILITY_UPDATED',
              toggledTitle,
              nextVal
                ? 'Enabled project for application matching and drafts.'
                : 'Excluded project from application matching and drafts.'
            ),
          };
        }),

      addProjectFile: (projectId, fileInput = {}) =>
        set((state) => ({
          _hasUserMutated: true,
          projects: state.projects.map((p) => {
            if (p.id !== projectId) return p;
            const newFile = {
              id: createId('file'),
              name: fileInput.name || 'evidence-notes.md',
              kind: fileInput.kind || (fileInput.url ? 'link' : 'doc'),
              label: fileInput.label || 'Supporting file',
              url: fileInput.url ? String(fileInput.url).trim() : null,
            };
            return {
              ...p,
              files: [...(p.files || []), newFile],
            };
          }),
        })),

      // --- Vacancies Action ---
      addPastedVacancy: (vacancyInput = {}) => {
        const state = get();
        const vacancy = vacancyInput.requirements
          ? vacancyInput
          : parseVacancyText(vacancyInput);
        const draft = buildInitialDraftForVacancy(vacancy, state.projects);
        const addToTracker = vacancyInput.addToTracker !== false;

        const newApp = addToTracker
          ? {
              id: createId('app'),
              vacancyId: vacancy.id,
              stage: 'saved',
              nextAction: `Review requirements match & start tailored draft for ${vacancy.company}`,
              dueDate: vacancy.deadline,
              notes: `Added from ${vacancy.source}.`,
              externalSubmissionConfirmed: false,
              updatedAt: SESSION_REFERENCE_DATE,
            }
          : null;

        set({
          _hasUserMutated: true,
          vacancies: [vacancy, ...state.vacancies],
          drafts: {
            ...state.drafts,
            [vacancy.id]: draft,
          },
          applications: newApp ? [newApp, ...state.applications] : state.applications,
          governance: appendAuditEntry(
            state.governance,
            'VACANCY_PASTED',
            `${vacancy.title} — ${vacancy.company}`,
            `Parsed from ${vacancy.source} into CCG requirements checklist.`
          ),
        });

        return vacancy;
      },

      // --- Drafts & Human Approval Gates ---
      approveCvDiff: (vacancyId, diffId) =>
        set((state) => {
          const draft = state.drafts[vacancyId];
          if (!draft) return {};
          const approvedAt = new Date().toISOString();
          return {
            _hasUserMutated: true,
            drafts: {
              ...state.drafts,
              [vacancyId]: {
                ...draft,
                cvDiffs: draft.cvDiffs.map((d) =>
                  d.id === diffId ? { ...d, status: 'approved', approvedAt } : d
                ),
              },
            },
            governance: appendAuditEntry(
              state.governance,
              'DIFF_APPROVED',
              `${vacancyId} · ${diffId}`,
              'Candidate explicitly approved CV diff revision.'
            ),
          };
        }),

      editCvDiff: (vacancyId, diffId, editedText) =>
        set((state) => {
          const draft = state.drafts[vacancyId];
          if (!draft) return {};
          return {
            _hasUserMutated: true,
            drafts: {
              ...state.drafts,
              [vacancyId]: {
                ...draft,
                cvDiffs: draft.cvDiffs.map((d) =>
                  d.id === diffId
                    ? {
                        ...d,
                        editedText,
                        status: 'edited',
                        approvedAt: null,
                      }
                    : d
                ),
              },
            },
          };
        }),

      approveCoverLetter: (vacancyId) =>
        set((state) => {
          const draft = state.drafts[vacancyId];
          if (!draft) return {};
          const approvedAt = new Date().toISOString();
          return {
            _hasUserMutated: true,
            drafts: {
              ...state.drafts,
              [vacancyId]: {
                ...draft,
                coverLetter: {
                  ...draft.coverLetter,
                  status: 'approved',
                  approvedAt,
                },
              },
            },
            governance: appendAuditEntry(
              state.governance,
              'COVER_LETTER_APPROVED',
              vacancyId,
              'Candidate explicitly approved tailored cover letter.'
            ),
          };
        }),

      editCoverLetter: (vacancyId, editedBody) =>
        set((state) => {
          const draft = state.drafts[vacancyId];
          if (!draft) return {};
          return {
            _hasUserMutated: true,
            drafts: {
              ...state.drafts,
              [vacancyId]: {
                ...draft,
                coverLetter: {
                  ...draft.coverLetter,
                  editedBody,
                  status: 'edited',
                  approvedAt: null,
                },
              },
            },
          };
        }),

      recordDraftExport: (vacancyId, exportEntry) =>
        set((state) => {
          const draft = state.drafts[vacancyId];
          if (!draft) return {};
          const entry = {
            id: exportEntry.id || createId('exp'),
            type: exportEntry.type || 'cv',
            fileName: exportEntry.fileName || 'Aisha-Khan-Export.txt',
            exportedAt: exportEntry.exportedAt || new Date().toISOString(),
          };
          return {
            _hasUserMutated: true,
            drafts: {
              ...state.drafts,
              [vacancyId]: {
                ...draft,
                exportHistory: [entry, ...(draft.exportHistory || [])],
              },
            },
            governance: appendAuditEntry(
              state.governance,
              'DRAFT_EXPORTED',
              entry.fileName,
              'Exported after human accuracy confirmation.'
            ),
          };
        }),

      // --- Tracker Actions ---
      addApplication: (applicationInput = {}) => {
        const targetStage = applicationInput.stage || 'saved';
        if (
          targetStage === 'applied' &&
          applicationInput.externalSubmissionConfirmed !== true
        ) {
          return {
            error:
              'External submission confirmation is required before marking an application as Applied.',
          };
        }

        const newApp = {
          id: createId('app'),
          vacancyId: applicationInput.vacancyId,
          stage: targetStage,
          nextAction: applicationInput.nextAction || 'Review requirements checklist',
          dueDate: applicationInput.dueDate || '2026-04-15',
          notes: applicationInput.notes || '',
          externalSubmissionConfirmed: Boolean(
            targetStage === 'applied' &&
              applicationInput.externalSubmissionConfirmed === true
          ),
          updatedAt: SESSION_REFERENCE_DATE,
        };

        set((state) => ({
          _hasUserMutated: true,
          applications: [newApp, ...state.applications],
          governance: appendAuditEntry(
            state.governance,
            targetStage === 'applied'
              ? 'EXTERNAL_SUBMISSION_CONFIRMED'
              : 'APPLICATION_ADDED',
            applicationInput.vacancyId || newApp.id,
            `Added tracker item in ${newApp.stage} stage.`
          ),
        }));

        return { ok: true, application: newApp };
      },

      moveApplicationStage: (
        applicationId,
        targetStage,
        externalSubmissionConfirmed = false
      ) =>
        set((state) => {
          if (targetStage === 'applied' && externalSubmissionConfirmed !== true) {
            return {};
          }
          let targetLabel = applicationId;
          const applications = state.applications.map((app) => {
            if (app.id !== applicationId) return app;
            targetLabel = app.vacancyId;
            return {
              ...app,
              stage: targetStage,
              externalSubmissionConfirmed:
                targetStage === 'applied'
                  ? true
                  : app.externalSubmissionConfirmed,
              updatedAt: SESSION_REFERENCE_DATE,
            };
          });

          const actionType =
            targetStage === 'applied'
              ? 'EXTERNAL_SUBMISSION_CONFIRMED'
              : 'STAGE_MOVED';

          return {
            _hasUserMutated: true,
            applications,
            governance: appendAuditEntry(
              state.governance,
              actionType,
              targetLabel,
              `Moved application stage to "${targetStage}".`
            ),
          };
        }),

      // --- Interview Actions ---
      setActiveQuestionIndex: (index) =>
        set((state) => {
          const max = Math.max(0, (state.interview.questions?.length || 1) - 1);
          const safeIndex = Math.min(Math.max(0, Number(index) || 0), max);
          return {
            _hasUserMutated: true,
            interview: {
              ...state.interview,
              activeQuestionIndex: safeIndex,
            },
          };
        }),

      updatePracticeAnswer: (questionId, practiceAnswer) =>
        set((state) => ({
          _hasUserMutated: true,
          interview: {
            ...state.interview,
            questions: state.interview.questions.map((q) =>
              q.id === questionId
                ? {
                    ...q,
                    practiceAnswer,
                    lastUpdatedAt: SESSION_REFERENCE_DATE,
                  }
                : q
            ),
          },
        })),

      // --- Skill Roadmap Actions ---
      toggleRoadmapStep: (skillKey, stepId, fallbackMilestone = null) =>
        set((state) => {
          let existing =
            state.skillRoadmap.milestonesBySkillKey[skillKey] || fallbackMilestone;
          if (!existing) {
            const gaps = computeSkillRoadmapGaps(
              state.vacancies,
              state.projects,
              state.skillRoadmap
            );
            const matchedGap = gaps.find((g) => g.skillKey === skillKey);
            existing = matchedGap?.milestone || null;
          }
          if (!existing) return {};

          const nextSteps = (existing.steps || []).map((step) =>
            step.id === stepId ? { ...step, completed: !step.completed } : step
          );
          const nextStatus = computeMilestoneStatus(nextSteps);

          return {
            _hasUserMutated: true,
            skillRoadmap: {
              ...state.skillRoadmap,
              milestonesBySkillKey: {
                ...state.skillRoadmap.milestonesBySkillKey,
                [skillKey]: {
                  ...existing,
                  steps: nextSteps,
                  status: nextStatus,
                },
              },
            },
          };
        }),

      // --- Recruiter Message Actions ---
      addRecruiterMessage: (messageInput = {}) =>
        set((state) => {
          const rawMessage = String(messageInput.rawMessage || '').trim();
          const analyzed = analyzeRecruiterMessage(rawMessage, messageInput);
          const newMsg = {
            id: createId('msg'),
            senderName: messageInput.senderName || 'Recruiter Contact',
            company: messageInput.company || 'Partner Company',
            roleTitle: messageInput.roleTitle || 'Software Intern',
            receivedAt: messageInput.receivedAt || SESSION_REFERENCE_DATE,
            rawMessage,
            consentToAnalyze: false,
            summary: analyzed.summary,
            draftReply: analyzed.draftReply,
            replyStatus: 'awaiting_consent',
            approvedAt: null,
          };
          return {
            _hasUserMutated: true,
            recruiterMessages: [newMsg, ...state.recruiterMessages],
            governance: appendAuditEntry(
              state.governance,
              'MESSAGE_ADDED',
              `${newMsg.senderName} — ${newMsg.company}`,
              'Added recruiter message awaiting explicit consent to summarize/draft.'
            ),
          };
        }),

      grantMessageConsent: (messageId) =>
        set((state) => {
          let label = messageId;
          const recruiterMessages = state.recruiterMessages.map((msg) => {
            if (msg.id !== messageId) return msg;
            label = `${msg.senderName} (${msg.company})`;
            return {
              ...msg,
              consentToAnalyze: true,
              replyStatus:
                msg.replyStatus === 'awaiting_consent' ? 'draft_ready' : msg.replyStatus,
            };
          });
          return {
            _hasUserMutated: true,
            recruiterMessages,
            governance: appendAuditEntry(
              state.governance,
              'MESSAGE_CONSENT_GRANTED',
              label,
              'User granted informed consent to summarize message and draft reply.'
            ),
          };
        }),

      updateMessageReply: (messageId, draftReply) =>
        set((state) => ({
          _hasUserMutated: true,
          recruiterMessages: state.recruiterMessages.map((msg) =>
            msg.id === messageId
              ? {
                  ...msg,
                  draftReply,
                  replyStatus: msg.consentToAnalyze ? 'draft_ready' : 'awaiting_consent',
                  approvedAt: null,
                }
              : msg
          ),
        })),

      approveMessageReply: (messageId) => {
        const current = get();
        const target = current.recruiterMessages.find((m) => m.id === messageId);
        if (!target) {
          return { error: 'Recruiter message not found.' };
        }
        if (target.consentToAnalyze !== true) {
          return {
            error:
              'Informed consent is required before approving a recruiter reply.',
          };
        }
        const label = `${target.senderName} (${target.company})`;
        const approvedAt = new Date().toISOString();
        set((state) => ({
          _hasUserMutated: true,
          recruiterMessages: state.recruiterMessages.map((msg) =>
            msg.id === messageId
              ? { ...msg, replyStatus: 'approved', approvedAt }
              : msg
          ),
          governance: appendAuditEntry(
            state.governance,
            'REPLY_APPROVED',
            label,
            'Candidate explicitly approved recruiter reply wording.'
          ),
        }));
        return { ok: true };
      },

      markMessageReplySent: (messageId) =>
        set((state) => {
          const target = state.recruiterMessages.find((m) => m.id === messageId);
          if (!target || target.replyStatus !== 'approved') return {};
          return {
            _hasUserMutated: true,
            recruiterMessages: state.recruiterMessages.map((msg) =>
              msg.id === messageId
                ? { ...msg, replyStatus: 'sent_confirmed' }
                : msg
            ),
            governance: appendAuditEntry(
              state.governance,
              'REPLY_MARKED_SENT',
              `${target.senderName} (${target.company})`,
              'User confirmed reply was sent externally.'
            ),
          };
        }),

      // --- Plans & Governance Actions ---
      selectPlan: (planId) =>
        set((state) => ({
          _hasUserMutated: true,
          governance: appendAuditEntry(
            {
              ...state.governance,
              activePlanId: planId,
            },
            'PLAN_SELECTED',
            planId,
            `Switched workspace plan selection to "${planId}".`
          ),
        })),

      submitCohortInquiryState: (payload = {}) =>
        set((state) => ({
          _hasUserMutated: true,
          governance: appendAuditEntry(
            {
              ...state.governance,
              cohortInquiry: {
                submitted: true,
                institution: payload.institution || '',
                contactEmail: payload.contactEmail || '',
              },
            },
            'COHORT_INQUIRY_SUBMITTED',
            payload.institution || 'University Cohort',
            `Submitted cohort inquiry for ${payload.contactEmail || 'placement office'}.`
          ),
        })),

      toggleConsent: (consentKey) =>
        set((state) => {
          const currentVal = Boolean(state.governance.consents?.[consentKey]);
          const nextVal = !currentVal;
          return {
            _hasUserMutated: true,
            governance: appendAuditEntry(
              {
                ...state.governance,
                consents: {
                  ...state.governance.consents,
                  [consentKey]: nextVal,
                },
              },
              'CONSENT_UPDATED',
              consentKey,
              `${consentKey} set to ${nextVal ? 'enabled' : 'disabled'}.`
            ),
          };
        }),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => browserStorage),
      skipHydration: true,
      partialize: (state) => ({
        profile: state.profile,
        projects: state.projects,
        vacancies: state.vacancies,
        drafts: state.drafts,
        applications: state.applications,
        interview: state.interview,
        skillRoadmap: state.skillRoadmap,
        recruiterMessages: state.recruiterMessages,
        governance: state.governance,
        _hasUserMutated: state._hasUserMutated,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true, hadPersistedOnRehydrate);
      },
    }
  )
);
