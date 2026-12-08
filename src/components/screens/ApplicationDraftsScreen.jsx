'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileCode2,
  FileText,
  FolderCheck,
  Pencil,
  ShieldCheck,
} from 'lucide-react';
import { useCareerData } from '@/hooks/useCareerData';
import {
  computeDaysRemaining,
  formatShortDate,
} from '@/lib/utils';
import { exportDraftDocument } from '@/services/careerService';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';

function getStatusMeta(status) {
  if (status === 'approved') {
    return { label: 'Approved', variant: 'mint' };
  }
  if (status === 'edited') {
    return { label: 'Edited (approval required)', variant: 'amber' };
  }
  return { label: 'In review', variant: 'amber' };
}

function getOverallCvStatus(cvDiffs = []) {
  if (!cvDiffs || cvDiffs.length === 0) return 'in_review';
  if (cvDiffs.every((d) => d.status === 'approved')) return 'approved';
  if (cvDiffs.some((d) => d.status === 'edited')) return 'edited';
  return 'in_review';
}

function formatIsoTimestamp(isoString) {
  if (!isoString) return 'Just now';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return String(isoString);
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function ApplicationDraftsScreen({
  initialData = null,
  initialVacancyId = null,
}) {
  const {
    vacancies = [],
    drafts = {},
    profile = {},
    projects = [],
    activeProjects = [],
    applications = [],
    vacancyMatchesById = {},
    approveCvDiff,
    editCvDiff,
    approveCoverLetter,
    editCoverLetter,
    recordDraftExport,
  } = useCareerData(initialData);

  const [selectedVacancyId, setSelectedVacancyId] = React.useState(() => {
    if (
      initialVacancyId &&
      (initialData?.vacancies || []).some((v) => v.id === initialVacancyId)
    ) {
      return initialVacancyId;
    }
    return initialData?.vacancies?.[0]?.id || 'vac-loomline';
  });

  React.useEffect(() => {
    if (
      initialVacancyId &&
      vacancies.some((v) => v.id === initialVacancyId)
    ) {
      setSelectedVacancyId(initialVacancyId);
    }
  }, [initialVacancyId, vacancies]);

  const activeVacancy = React.useMemo(
    () =>
      vacancies.find((v) => v.id === selectedVacancyId) ||
      vacancies[0] ||
      null,
    [vacancies, selectedVacancyId]
  );

  const activeDraft = React.useMemo(() => {
    if (!activeVacancy) return null;
    return (
      drafts[activeVacancy.id] || {
        vacancyId: activeVacancy.id,
        cvDiffs: [],
        coverLetter: {
          subject: `Application for ${activeVacancy.title} — Aisha Khan`,
          body: '',
          editedBody: null,
          status: 'in_review',
          approvedAt: null,
          linkedProjectIds: [],
        },
        exportHistory: [],
      }
    );
  }, [activeVacancy, drafts]);

  const linkedApplication = React.useMemo(() => {
    if (!activeVacancy) return null;
    return (
      applications.find((app) => app.vacancyId === activeVacancy.id) || null
    );
  }, [applications, activeVacancy]);

  const activeMatch = activeVacancy
    ? vacancyMatchesById[activeVacancy.id]
    : null;

  const [activeTab, setActiveTab] = React.useState('cv-draft');

  // Inline editing state
  const [editingDiffId, setEditingDiffId] = React.useState(null);
  const [diffEditorValue, setDiffEditorValue] = React.useState('');
  const [isEditingCoverLetter, setIsEditingCoverLetter] = React.useState(false);
  const [coverLetterEditorValue, setCoverLetterEditorValue] =
    React.useState('');

  // Human-in-the-loop approval confirmation modal state
  const [approvalTarget, setApprovalTarget] = React.useState(null);
  const [approvalChecked, setApprovalChecked] = React.useState(false);

  // Mandatory export approval modal state
  const [exportModalType, setExportModalType] = React.useState(null);
  const [exportAccuracyChecked, setExportAccuracyChecked] =
    React.useState(false);
  const [isExporting, setIsExporting] = React.useState(false);

  // Inline feedback banner
  const [feedbackBanner, setFeedbackBanner] = React.useState(null);

  const handleVacancyChange = (nextId) => {
    setSelectedVacancyId(nextId);
    setEditingDiffId(null);
    setIsEditingCoverLetter(false);
    setFeedbackBanner(null);
  };

  // Start editing a CV diff
  const handleStartEditDiff = (diff) => {
    setEditingDiffId(diff.id);
    setDiffEditorValue(diff.editedText || diff.suggestedText || '');
  };

  const handleSaveDiffEdit = (diffId) => {
    if (!activeVacancy) return;
    const trimmed = diffEditorValue.trim();
    if (!trimmed) return;
    editCvDiff(activeVacancy.id, diffId, trimmed);
    setEditingDiffId(null);
    setFeedbackBanner({
      tone: 'amber',
      message:
        'Saved custom wording. Status is now "Edited (approval required)" — click Approve change to verify before export.',
    });
  };

  // Start editing Cover Letter
  const handleStartEditCoverLetter = () => {
    setIsEditingCoverLetter(true);
    setCoverLetterEditorValue(
      activeDraft?.coverLetter?.editedBody ||
        activeDraft?.coverLetter?.body ||
        ''
    );
  };

  const handleSaveCoverLetterEdit = () => {
    if (!activeVacancy) return;
    const trimmed = coverLetterEditorValue.trim();
    if (!trimmed) return;
    editCoverLetter(activeVacancy.id, trimmed);
    setIsEditingCoverLetter(false);
    setFeedbackBanner({
      tone: 'amber',
      message:
        'Saved cover letter wording. Status is now "Edited (approval required)" — approve the cover letter before clean export.',
    });
  };

  // Open human-in-the-loop approval confirmation
  const openApproveDiffModal = (diff) => {
    setApprovalChecked(false);
    setApprovalTarget({
      kind: 'diff',
      diffId: diff.id,
      title: diff.sectionLabel,
      previewText: diff.editedText || diff.suggestedText,
    });
  };

  const openApproveCoverLetterModal = () => {
    setApprovalChecked(false);
    setApprovalTarget({
      kind: 'cover-letter',
      title: 'Cover letter',
      previewText:
        activeDraft?.coverLetter?.editedBody ||
        activeDraft?.coverLetter?.body ||
        '',
    });
  };

  const handleConfirmApproval = () => {
    if (!activeVacancy || !approvalTarget || !approvalChecked) return;
    if (approvalTarget.kind === 'diff') {
      approveCvDiff(activeVacancy.id, approvalTarget.diffId);
      setFeedbackBanner({
        tone: 'mint',
        message: `Approved "${approvalTarget.title}" CV revision after verification.`,
      });
    } else {
      approveCoverLetter(activeVacancy.id);
      setFeedbackBanner({
        tone: 'mint',
        message: 'Approved cover letter wording after verification.',
      });
    }
    setApprovalTarget(null);
    setApprovalChecked(false);
  };

  // Open export confirmation gate
  const openExportModal = (type) => {
    setExportAccuracyChecked(false);
    setExportModalType(type);
  };

  const handleConfirmExport = async () => {
    if (!activeVacancy || !activeDraft || !exportAccuracyChecked) return;
    setIsExporting(true);
    try {
      const exportResult = await exportDraftDocument({
        vacancy: activeVacancy,
        draft: activeDraft,
        type: exportModalType,
        profile,
        projects,
      });
      recordDraftExport(activeVacancy.id, exportResult);
      setExportModalType(null);
      setExportAccuracyChecked(false);
      setFeedbackBanner({
        tone: 'mint',
        message: `Exported ${exportResult.fileName} and logged to export history.`,
      });
    } finally {
      setIsExporting(false);
    }
  };

  if (!activeVacancy || !activeDraft) {
    return (
      <Card className="p-8 text-center">
        <CardTitle>No vacancies available for drafting</CardTitle>
        <CardDescription className="mt-2">
          Paste a vacancy description from Overview or Job matches to generate
          an evidence-grounded draft.
        </CardDescription>
      </Card>
    );
  }

  const cvDiffs = activeDraft.cvDiffs || [];
  const overallCvStatus = getOverallCvStatus(cvDiffs);
  const overallCvMeta = getStatusMeta(overallCvStatus);

  const coverLetter = activeDraft.coverLetter || {};
  const coverLetterMeta = getStatusMeta(coverLetter.status || 'in_review');

  const activeTabMeta =
    activeTab === 'cover-letter' ? coverLetterMeta : overallCvMeta;

  const approvedDiffsCount = cvDiffs.filter(
    (d) => d.status === 'approved'
  ).length;
  const pendingDiffsCount = cvDiffs.length - approvedDiffsCount;
  const isCoverLetterApproved = coverLetter.status === 'approved';

  const daysRemaining = computeDaysRemaining(activeVacancy.deadline);
  const totalActiveFiles = activeProjects.reduce(
    (acc, p) => acc + (p.files?.length || 0),
    0
  );

  // Filter cover letter linked projects live through activeProjects
  const activeCoverProjects = activeProjects.filter((p) =>
    (coverLetter.linkedProjectIds || []).includes(p.id)
  );
  const excludedCoverProjects = projects.filter(
    (p) =>
      !p.useInApplications &&
      (coverLetter.linkedProjectIds || []).includes(p.id)
  );

  return (
    <div className="space-y-6">
      {/* Page Header & Vacancy Switcher */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-[#0F1E2E]">
              Application drafts
            </h1>
            <Badge variant={activeTabMeta.variant}>{activeTabMeta.label}</Badge>
          </div>
          <p className="text-sm text-[#475569]">
            Compare suggested edits against your current CV and confirmed
            project files. Explicit approval is required before clean export.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="w-full sm:w-[290px]">
            <Select
              value={activeVacancy.id}
              onValueChange={handleVacancyChange}
            >
              <SelectTrigger aria-label="Select target vacancy">
                <SelectValue placeholder="Select vacancy" />
              </SelectTrigger>
              <SelectContent>
                {vacancies.map((vac) => (
                  <SelectItem key={vac.id} value={vac.id}>
                    {vac.title} — {vac.company}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              onClick={() => openExportModal('cover-letter')}
              className="gap-1.5"
            >
              <Download className="h-4 w-4" />
              Export cover letter
            </Button>
            <Button
              onClick={() => openExportModal('cv')}
              className="gap-1.5"
            >
              <Download className="h-4 w-4" />
              Export CV
            </Button>
          </div>
        </div>
      </div>

      {/* Inline Feedback Banner */}
      {feedbackBanner && (
        <div
          role="status"
          className={
            feedbackBanner.tone === 'mint'
              ? 'flex items-center justify-between gap-3 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3 text-sm text-[#065F46]'
              : 'flex items-center justify-between gap-3 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-sm text-[#B45309]'
          }
        >
          <div className="flex items-center gap-2.5">
            {feedbackBanner.tone === 'mint' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0" />
            )}
            <span>{feedbackBanner.message}</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setFeedbackBanner(null)}
            className="h-7 px-2 text-xs"
          >
            Dismiss
          </Button>
        </div>
      )}

      {/* Main 2-column Workspace */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Tabs + Diff Cards / Cover Letter */}
        <div className="space-y-4 lg:col-span-8">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <TabsList aria-label="Draft document sections">
                <TabsTrigger value="cv-draft" className="gap-2">
                  <span>CV draft</span>
                  <Badge variant={overallCvMeta.variant} className="tabular-nums">
                    {approvedDiffsCount}/{cvDiffs.length} approved
                  </Badge>
                </TabsTrigger>
                <TabsTrigger value="cover-letter" className="gap-2">
                  <span>Cover letter</span>
                  <Badge variant={coverLetterMeta.variant}>
                    {coverLetterMeta.label}
                  </Badge>
                </TabsTrigger>
              </TabsList>

              <div className="flex items-center gap-2 text-xs text-[#64748B]">
                <ShieldCheck className="h-4 w-4 text-[#0F5246]" />
                <span>
                  Human-in-the-loop: verify every claim before approving
                </span>
              </div>
            </div>

            {/* CV Draft Tab */}
            <TabsContent value="cv-draft" className="space-y-4">
              {cvDiffs.length === 0 ? (
                <Card>
                  <CardContent className="p-6 text-sm text-[#64748B]">
                    No CV diffs queued for this vacancy yet.
                  </CardContent>
                </Card>
              ) : (
                cvDiffs.map((diff) => {
                  const statusMeta = getStatusMeta(diff.status);
                  const isEditing = editingDiffId === diff.id;
                  const displayRevision =
                    diff.editedText || diff.suggestedText;

                  // Live-filter cited project evidence through activeProjects
                  const citedActiveProjects = activeProjects.filter((p) =>
                    (diff.linkedProjectIds || []).includes(p.id)
                  );
                  const excludedLinkedProjects = projects.filter(
                    (p) =>
                      !p.useInApplications &&
                      (diff.linkedProjectIds || []).includes(p.id)
                  );

                  return (
                    <Card key={diff.id}>
                      <CardHeader className="pb-3">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <CardTitle>{diff.sectionLabel}</CardTitle>
                              <Badge variant={statusMeta.variant}>
                                {statusMeta.label}
                              </Badge>
                            </div>
                            <CardDescription>
                              Tailored for {activeVacancy.title} at{' '}
                              {activeVacancy.company}
                              {diff.approvedAt
                                ? ` · Approved ${formatIsoTimestamp(
                                    diff.approvedAt
                                  )}`
                                : ''}
                            </CardDescription>
                          </div>
                        </div>
                      </CardHeader>

                      <CardContent className="space-y-4">
                        {/* Side-by-side / stacked Current vs Suggested */}
                        <div className="grid gap-3 md:grid-cols-2">
                          <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                              CURRENT CV
                            </p>
                            <p className="text-sm leading-relaxed text-[#475569]">
                              {diff.currentText}
                            </p>
                          </div>

                          <div
                            className={
                              diff.status === 'approved'
                                ? 'rounded-lg border border-[#A7F3D0] bg-[#ECFDF5]/60 p-3.5'
                                : 'rounded-lg border border-[#CBD5E1] bg-white p-3.5'
                            }
                          >
                            <div className="mb-1.5 flex items-center justify-between gap-2">
                              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0F5246]">
                                {diff.editedText
                                  ? 'SUGGESTED REVISION (EDITED)'
                                  : 'SUGGESTED REVISION'}
                              </p>
                              {diff.status === 'edited' && (
                                <span className="text-[11px] font-medium text-[#B45309]">
                                  Re-approval needed
                                </span>
                              )}
                            </div>

                            {isEditing ? (
                              <div className="space-y-2.5">
                                <label
                                  htmlFor={`edit-diff-${diff.id}`}
                                  className="sr-only"
                                >
                                  Edit wording for {diff.sectionLabel}
                                </label>
                                <Textarea
                                  id={`edit-diff-${diff.id}`}
                                  rows={4}
                                  value={diffEditorValue}
                                  onChange={(e) =>
                                    setDiffEditorValue(e.target.value)
                                  }
                                />
                                <p className="text-xs text-[#B45309]">
                                  Saving edits sets status to{' '}
                                  <strong>Edited (approval required)</strong>.
                                  You must still click{' '}
                                  <strong>Approve change</strong> before clean
                                  export.
                                </p>
                                <div className="flex flex-wrap items-center justify-end gap-2">
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setEditingDiffId(null)}
                                  >
                                    Cancel
                                  </Button>
                                  <Button
                                    type="button"
                                    size="sm"
                                    onClick={() => handleSaveDiffEdit(diff.id)}
                                    disabled={!diffEditorValue.trim()}
                                  >
                                    Save wording
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <p className="text-sm leading-relaxed text-[#0F1E2E]">
                                {displayRevision}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Cited Project Evidence Pills (live filtered by activeProjects) */}
                        <div className="space-y-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-[#475569]">
                              Cited project evidence (active in applications)
                            </span>
                            <Link
                              href="/projects"
                              className="text-xs font-medium text-[#0F5246] hover:underline"
                            >
                              Manage on Project evidence
                            </Link>
                          </div>

                          {citedActiveProjects.length > 0 ? (
                            <div className="flex flex-wrap items-center gap-2">
                              {citedActiveProjects.map((proj) => (
                                <React.Fragment key={proj.id}>
                                  <Badge variant="mint" className="gap-1">
                                    <FolderCheck className="h-3 w-3" />
                                    {proj.title}
                                  </Badge>
                                  {(proj.files || []).map((file) => (
                                    <Badge
                                      key={file.id}
                                      variant="slate"
                                      className="gap-1 font-mono text-[11px]"
                                    >
                                      <FileCode2 className="h-3 w-3 text-[#0F5246]" />
                                      {file.name}
                                    </Badge>
                                  ))}
                                </React.Fragment>
                              ))}
                            </div>
                          ) : (
                            <p className="text-xs text-[#64748B]">
                              No active cited project files currently enabled
                              for this section. Verify claims manually or enable
                              project evidence.
                            </p>
                          )}

                          {excludedLinkedProjects.length > 0 && (
                            <p className="text-xs text-[#B45309]">
                              Note:{' '}
                              {excludedLinkedProjects
                                .map((p) => p.title)
                                .join(', ')}{' '}
                              currently has &ldquo;Use in applications&rdquo;
                              toggled off, so its files are omitted from cited
                              evidence.
                            </p>
                          )}
                        </div>
                      </CardContent>

                      <CardFooter className="flex-wrap justify-between gap-2 bg-[#F8FAFC]/50">
                        <span className="text-xs text-[#64748B]">
                          {diff.status === 'approved'
                            ? 'Verified by candidate. Editing will require re-approval.'
                            : 'Requires explicit human verification before clean export.'}
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleStartEditDiff(diff)}
                            className="gap-1.5"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit wording
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => openApproveDiffModal(diff)}
                            disabled={diff.status === 'approved'}
                            className="gap-1.5"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {diff.status === 'approved'
                              ? 'Approved'
                              : 'Approve change'}
                          </Button>
                        </div>
                      </CardFooter>
                    </Card>
                  );
                })
              )}
            </TabsContent>

            {/* Cover Letter Tab */}
            <TabsContent value="cover-letter" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <CardTitle>Tailored cover letter</CardTitle>
                        <Badge variant={coverLetterMeta.variant}>
                          {coverLetterMeta.label}
                        </Badge>
                      </div>
                      <CardDescription>
                        Grounded only in your confirmed coursework projects and
                        honest about skills you are actively practicing.
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                      SUBJECT LINE
                    </p>
                    <p className="mt-0.5 text-sm font-medium text-[#0F1E2E]">
                      {coverLetter.subject ||
                        `Application for ${activeVacancy.title} — Aisha Khan`}
                    </p>
                  </div>

                  <div className="rounded-lg border border-[#E2E8F0] bg-white p-4">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0F5246]">
                        {coverLetter.editedBody
                          ? 'LETTER BODY (EDITED)'
                          : 'LETTER BODY'}
                      </p>
                      {coverLetter.status === 'edited' && (
                        <span className="text-xs font-medium text-[#B45309]">
                          Edited — approval required
                        </span>
                      )}
                    </div>

                    {isEditingCoverLetter ? (
                      <div className="space-y-3">
                        <label
                          htmlFor="cover-letter-editor"
                          className="sr-only"
                        >
                          Edit cover letter wording
                        </label>
                        <Textarea
                          id="cover-letter-editor"
                          rows={10}
                          value={coverLetterEditorValue}
                          onChange={(e) =>
                            setCoverLetterEditorValue(e.target.value)
                          }
                        />
                        <p className="text-xs text-[#B45309]">
                          Saving edits sets status to{' '}
                          <strong>Edited (approval required)</strong>. Click{' '}
                          <strong>Approve cover letter</strong> to verify before
                          clean export.
                        </p>
                        <div className="flex flex-wrap justify-end gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setIsEditingCoverLetter(false)}
                          >
                            Cancel
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            onClick={handleSaveCoverLetterEdit}
                            disabled={!coverLetterEditorValue.trim()}
                          >
                            Save wording
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="whitespace-pre-line text-sm leading-relaxed text-[#0F1E2E]">
                        {coverLetter.editedBody || coverLetter.body}
                      </div>
                    )}
                  </div>

                  {/* Linked confirmed projects (live filtered) */}
                  <div className="space-y-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                    <span className="text-xs font-medium text-[#475569]">
                      Linked confirmed project evidence
                    </span>
                    {activeCoverProjects.length > 0 ? (
                      <div className="flex flex-wrap items-center gap-2">
                        {activeCoverProjects.map((proj) => (
                          <React.Fragment key={proj.id}>
                            <Badge variant="mint" className="gap-1">
                              <FolderCheck className="h-3 w-3" />
                              {proj.title}
                            </Badge>
                            {(proj.files || []).map((file) => (
                              <Badge
                                key={file.id}
                                variant="slate"
                                className="gap-1 font-mono text-[11px]"
                              >
                                <FileCode2 className="h-3 w-3 text-[#0F5246]" />
                                {file.name}
                              </Badge>
                            ))}
                          </React.Fragment>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-[#64748B]">
                        No linked projects are currently active for
                        applications.
                      </p>
                    )}

                    {excludedCoverProjects.length > 0 && (
                      <p className="text-xs text-[#B45309]">
                        Excluded from applications:{' '}
                        {excludedCoverProjects.map((p) => p.title).join(', ')}.
                      </p>
                    )}
                  </div>
                </CardContent>

                <CardFooter className="flex-wrap justify-between gap-2 bg-[#F8FAFC]/50">
                  <span className="text-xs text-[#64748B]">
                    {coverLetter.approvedAt
                      ? `Approved ${formatIsoTimestamp(coverLetter.approvedAt)}`
                      : 'Review every project claim before approving.'}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleStartEditCoverLetter}
                      className="gap-1.5"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit wording
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => openExportModal('cover-letter')}
                      className="gap-1.5"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Export cover letter
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={openApproveCoverLetterModal}
                      disabled={isCoverLetterApproved}
                      className="gap-1.5"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {isCoverLetterApproved
                        ? 'Approved'
                        : 'Approve cover letter'}
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Column: Evidence Used, Deadline, Export History */}
        <div className="space-y-4 lg:col-span-4">
          {/* Evidence used (live-computed from activeProjects) */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-sm">Evidence used</CardTitle>
                <Badge variant="mint" className="tabular-nums">
                  {activeProjects.length} active · {totalActiveFiles} files
                </Badge>
              </div>
              <CardDescription>
                Live-synced with projects toggled &ldquo;Use in
                applications&rdquo;.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {activeProjects.length === 0 ? (
                <div className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs text-[#B45309]">
                  No projects currently have &ldquo;Use in applications&rdquo;
                  enabled. Toggle a project on Project evidence to cite its
                  files.
                </div>
              ) : (
                activeProjects.map((proj) => (
                  <div
                    key={proj.id}
                    className="space-y-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-[#0F1E2E]">
                        {proj.title}
                      </p>
                      <span className="shrink-0 text-[11px] text-[#64748B] tabular-nums">
                        {formatShortDate(proj.confirmedDate)}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(proj.files || []).map((file) =>
                        file.url ? (
                          <a
                            key={file.id}
                            href={file.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-full border border-[#E2E8F0] bg-white px-2.5 py-0.5 font-mono text-[11px] text-[#0F5246] hover:border-[#0F5246]"
                          >
                            <ExternalLink className="h-3 w-3" />
                            {file.name}
                          </a>
                        ) : (
                          <span
                            key={file.id}
                            className="inline-flex items-center gap-1 rounded-full border border-[#E2E8F0] bg-white px-2.5 py-0.5 font-mono text-[11px] text-[#334155]"
                          >
                            <FileCode2 className="h-3 w-3 text-[#0F5246]" />
                            {file.name}
                          </span>
                        )
                      )}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
            <CardFooter className="py-3">
              <Link
                href="/projects"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F5246] hover:underline"
              >
                Manage project evidence
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </CardFooter>
          </Card>

          {/* Application deadline */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-sm">Application deadline</CardTitle>
                <CalendarClock className="h-4 w-4 text-[#0F5246]" />
              </div>
              <CardDescription>
                {activeVacancy.title} · {activeVacancy.company}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5">
                <div>
                  <p className="text-xs text-[#64748B]">Closing date</p>
                  <p className="text-sm font-semibold text-[#0F1E2E] tabular-nums">
                    {formatShortDate(activeVacancy.deadline)}
                  </p>
                </div>
                <Badge
                  variant={daysRemaining <= 7 ? 'amber' : 'slate'}
                  className="tabular-nums"
                >
                  {daysRemaining >= 0
                    ? `${daysRemaining} days left`
                    : 'Deadline passed'}
                </Badge>
              </div>

              {activeMatch && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#64748B]">Requirement coverage</span>
                  <Badge variant="mint" className="tabular-nums">
                    {activeMatch.summaryLabel}
                  </Badge>
                </div>
              )}

              {linkedApplication && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#64748B]">Tracker stage</span>
                  <Badge variant="slate" className="capitalize">
                    {linkedApplication.stage}
                  </Badge>
                </div>
              )}
            </CardContent>
            <CardFooter className="py-3">
              <Link
                href="/tracker"
                className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 text-xs font-medium text-[#0F1E2E] transition-colors hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5246] focus-visible:ring-offset-2"
              >
                Open tracker
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </CardFooter>
          </Card>

          {/* Export history */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-sm">Export history</CardTitle>
                <Badge variant="slate" className="tabular-nums">
                  {(activeDraft.exportHistory || []).length}
                </Badge>
              </div>
              <CardDescription>
                Every download requires explicit accuracy confirmation.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {(activeDraft.exportHistory || []).length === 0 ? (
                <div className="rounded-lg border border-dashed border-[#E2E8F0] p-3 text-xs text-[#64748B]">
                  No exports recorded yet for {activeVacancy.company}.
                </div>
              ) : (
                <ul className="space-y-2">
                  {activeDraft.exportHistory.map((entry) => (
                    <li
                      key={entry.id}
                      className="flex items-start justify-between gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 text-xs"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <FileText className="h-3.5 w-3.5 shrink-0 text-[#0F5246]" />
                          <span className="truncate font-mono font-medium text-[#0F1E2E]">
                            {entry.fileName}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#64748B] tabular-nums">
                          {formatIsoTimestamp(entry.exportedAt)}
                        </p>
                      </div>
                      <Badge variant="mint" className="shrink-0 uppercase">
                        {entry.type === 'cover-letter' ? 'Cover' : 'CV'}
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Human-in-the-Loop Diff / Cover Letter Approval Modal */}
      <Dialog
        open={Boolean(approvalTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setApprovalTarget(null);
            setApprovalChecked(false);
          }
        }}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <Badge variant="mint">
                <ShieldCheck className="h-3.5 w-3.5" />
                Human approval gate
              </Badge>
            </div>
            <DialogTitle>
              Approve {approvalTarget?.title || 'revision'}
            </DialogTitle>
            <DialogDescription>
              Confirm this wording accurately reflects your real coursework and
              projects for {activeVacancy.title} at {activeVacancy.company}.
            </DialogDescription>
          </DialogHeader>

          {approvalTarget?.previewText && (
            <div className="max-h-44 overflow-y-auto rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs leading-relaxed text-[#0F1E2E] whitespace-pre-line">
              {approvalTarget.previewText}
            </div>
          )}

          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#E2E8F0] bg-white p-3 text-xs leading-relaxed text-[#0F1E2E]">
            <Checkbox
              id="approve-verify-checkbox"
              checked={approvalChecked}
              onCheckedChange={(val) => setApprovalChecked(Boolean(val))}
              className="mt-0.5"
            />
            <span>
              I verify every claim matches my actual work and contains no
              fabricated metrics
            </span>
          </label>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setApprovalTarget(null);
                setApprovalChecked(false);
              }}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={!approvalChecked}
              onClick={handleConfirmApproval}
              className="gap-1.5"
            >
              <CheckCircle2 className="h-4 w-4" />
              Confirm approval
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Mandatory Export Approval Modal */}
      <Dialog
        open={Boolean(exportModalType)}
        onOpenChange={(open) => {
          if (!open) {
            setExportModalType(null);
            setExportAccuracyChecked(false);
          }
        }}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <Badge variant="mint">
                <ShieldCheck className="h-3.5 w-3.5" />
                Export approval gate
              </Badge>
            </div>
            <DialogTitle>
              {exportModalType === 'cover-letter'
                ? 'Confirm cover letter export'
                : 'Confirm CV revision export'}
            </DialogTitle>
            <DialogDescription>
              Review approval status for {activeVacancy.title} at{' '}
              {activeVacancy.company} before downloading your{' '}
              {exportModalType === 'cover-letter' ? 'cover letter' : 'CV'} file.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            {exportModalType === 'cv' ? (
              <>
                <div className="flex items-center justify-between rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs">
                  <span className="font-medium text-[#0F1E2E]">
                    CV sections summary
                  </span>
                  <div className="flex items-center gap-2 tabular-nums">
                    <Badge variant="mint">{approvedDiffsCount} approved</Badge>
                    <Badge
                      variant={pendingDiffsCount > 0 ? 'amber' : 'slate'}
                    >
                      {pendingDiffsCount} pending
                    </Badge>
                  </div>
                </div>

                <ul className="space-y-1.5">
                  {cvDiffs.map((diff) => {
                    const meta = getStatusMeta(diff.status);
                    return (
                      <li
                        key={diff.id}
                        className="flex items-center justify-between rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
                      >
                        <span className="font-medium text-[#0F1E2E]">
                          {diff.sectionLabel}
                        </span>
                        <Badge variant={meta.variant}>{meta.label}</Badge>
                      </li>
                    );
                  })}
                </ul>

                {pendingDiffsCount > 0 && (
                  <div className="flex items-start gap-2 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs text-[#B45309]">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      {pendingDiffsCount} section(s) are still unapproved or
                      edited. We recommend approving each change first, or
                      explicitly confirming accuracy below.
                    </span>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="flex items-center justify-between rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs">
                  <span className="font-medium text-[#0F1E2E]">
                    Cover letter status
                  </span>
                  <Badge variant={coverLetterMeta.variant}>
                    {coverLetterMeta.label}
                  </Badge>
                </div>

                {!isCoverLetterApproved && (
                  <div className="flex items-start gap-2 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs text-[#B45309]">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      This cover letter has not been marked Approved yet. Verify
                      its wording carefully before exporting.
                    </span>
                  </div>
                )}
              </>
            )}

            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#E2E8F0] bg-white p-3 text-xs leading-relaxed text-[#0F1E2E]">
              <Checkbox
                id="export-accuracy-checkbox"
                checked={exportAccuracyChecked}
                onCheckedChange={(val) =>
                  setExportAccuracyChecked(Boolean(val))
                }
                className="mt-0.5"
              />
              <span>
                I confirm this exported document contains only truthful,
                verified details from my actual work and no fabricated claims or
                metrics.
              </span>
            </label>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setExportModalType(null);
                setExportAccuracyChecked(false);
              }}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={!exportAccuracyChecked || isExporting}
              onClick={handleConfirmExport}
              className="gap-1.5"
            >
              <Download className="h-4 w-4" />
              {isExporting ? 'Preparing file...' : 'Confirm & export'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
