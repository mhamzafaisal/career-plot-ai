'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Filter,
  Kanban,
  List,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useCareerData } from '@/hooks/useCareerData';
import {
  SESSION_REFERENCE_DATE,
  computeDaysRemaining,
  formatMonthDay,
  formatShortDate,
} from '@/lib/utils';
import { parsePastedVacancy } from '@/services/careerService';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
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
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

const TRACKER_STAGES = [
  { id: 'saved', label: 'Saved', badgeVariant: 'slate' },
  { id: 'preparing', label: 'Preparing', badgeVariant: 'amber' },
  { id: 'applied', label: 'Applied', badgeVariant: 'mint' },
  { id: 'interview', label: 'Interview', badgeVariant: 'default' },
];

function getStageMeta(stageId) {
  return (
    TRACKER_STAGES.find((s) => s.id === stageId) || {
      id: stageId,
      label: 'Saved',
      badgeVariant: 'slate',
    }
  );
}

const INITIAL_ADD_FORM = {
  vacancyMode: 'existing',
  vacancyId: '',
  newTitle: '',
  newCompany: '',
  newLocation: 'Faisalabad',
  newWorkMode: 'On-site',
  newDeadline: '2026-04-20',
  newDescription: '',
  stage: 'saved',
  dueDate: '2026-04-15',
  nextAction: 'Review requirements checklist & start tailored draft',
  notes: '',
  externalSubmissionConfirmed: false,
};

export function ApplicationTrackerScreen({ initialData = null }) {
  const {
    applications = [],
    vacancies = [],
    projects = [],
    vacancyMatchesById = {},
    addApplication,
    addPastedVacancy,
    moveApplicationStage,
  } = useCareerData(initialData);

  const [viewMode, setViewMode] = React.useState('board');
  const [filterText, setFilterText] = React.useState('');
  const [stageFilter, setStageFilter] = React.useState('all');

  // + Add application modal state
  const [isAddOpen, setIsAddOpen] = React.useState(false);
  const [addForm, setAddForm] = React.useState(() => ({
    ...INITIAL_ADD_FORM,
    vacancyId: initialData?.vacancies?.[0]?.id || 'vac-loomline',
  }));
  const [addError, setAddError] = React.useState('');
  const [isSubmittingAdd, setIsSubmittingAdd] = React.useState(false);

  // Mandatory External Submission Confirmation modal state
  const [pendingAppliedMove, setPendingAppliedMove] = React.useState(null);
  const [externalConfirmedChecked, setExternalConfirmedChecked] =
    React.useState(false);

  // Inline feedback banner
  const [feedbackBanner, setFeedbackBanner] = React.useState(null);

  const vacanciesById = React.useMemo(() => {
    const map = {};
    vacancies.forEach((v) => {
      map[v.id] = v;
    });
    return map;
  }, [vacancies]);

  const enrichedApplications = React.useMemo(() => {
    return applications.map((app) => {
      const vacancy = vacanciesById[app.vacancyId] || {
        id: app.vacancyId,
        title: 'Internship role',
        company: 'Partner Employer',
        location: 'Faisalabad',
        workMode: 'On-site',
        deadline: app.dueDate || SESSION_REFERENCE_DATE,
      };
      const match = vacancyMatchesById[app.vacancyId] || {
        evidencedCount: 0,
        totalRequired: 0,
        summaryLabel: '0 of 0 evidenced',
      };
      const evidencePillLabel = `${match.evidencedCount} of ${match.totalRequired} evidenced`;
      return {
        ...app,
        vacancy,
        match,
        evidencePillLabel,
      };
    });
  }, [applications, vacanciesById, vacancyMatchesById]);

  const filteredApplications = React.useMemo(() => {
    const query = filterText.trim().toLowerCase();
    return enrichedApplications.filter((item) => {
      if (stageFilter !== 'all' && item.stage !== stageFilter) {
        return false;
      }
      if (!query) return true;
      const haystack = [
        item.vacancy.title,
        item.vacancy.company,
        item.vacancy.location,
        item.nextAction,
        item.notes,
        item.stage,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [enrichedApplications, filterText, stageFilter]);

  const applicationsByStage = React.useMemo(() => {
    const grouped = {
      saved: [],
      preparing: [],
      applied: [],
      interview: [],
    };
    filteredApplications.forEach((item) => {
      if (grouped[item.stage]) {
        grouped[item.stage].push(item);
      } else {
        grouped.saved.push(item);
      }
    });
    return grouped;
  }, [filteredApplications]);

  const upcomingActions = React.useMemo(() => {
    return [...enrichedApplications]
      .sort((a, b) => {
        const dA = computeDaysRemaining(a.dueDate || a.vacancy.deadline);
        const dB = computeDaysRemaining(b.dueDate || b.vacancy.deadline);
        return dA - dB;
      })
      .slice(0, 6);
  }, [enrichedApplications]);

  const handleStageSelectChange = (item, nextStage) => {
    if (!nextStage || nextStage === item.stage) return;

    if (nextStage === 'applied') {
      setExternalConfirmedChecked(false);
      setPendingAppliedMove({
        applicationId: item.id,
        title: item.vacancy.title,
        company: item.vacancy.company,
      });
      return;
    }

    moveApplicationStage(item.id, nextStage, false);
    const meta = getStageMeta(nextStage);
    setFeedbackBanner({
      tone: 'mint',
      message: `Moved ${item.vacancy.title} (${item.vacancy.company}) to ${meta.label}.`,
    });
  };

  const handleConfirmExternalSubmission = () => {
    if (!pendingAppliedMove || !externalConfirmedChecked) return;
    moveApplicationStage(pendingAppliedMove.applicationId, 'applied', true);
    setFeedbackBanner({
      tone: 'mint',
      message: `Confirmed external submission for ${pendingAppliedMove.title} at ${pendingAppliedMove.company} and moved to Applied.`,
    });
    setPendingAppliedMove(null);
    setExternalConfirmedChecked(false);
  };

  const openAddDialog = () => {
    setAddError('');
    setAddForm({
      ...INITIAL_ADD_FORM,
      vacancyId: vacancies[0]?.id || '',
    });
    setIsAddOpen(true);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setAddError('');

    if (addForm.stage === 'applied' && !addForm.externalSubmissionConfirmed) {
      setAddError(
        'Please confirm you personally submitted the application externally before adding it directly to Applied.'
      );
      return;
    }

    let targetVacancyId = addForm.vacancyId;

    if (addForm.vacancyMode === 'paste') {
      if (!addForm.newTitle.trim() || !addForm.newCompany.trim()) {
        setAddError('Please enter both role title and company name.');
        return;
      }
      setIsSubmittingAdd(true);
      try {
        const { vacancy } = await parsePastedVacancy(
          {
            title: addForm.newTitle,
            company: addForm.newCompany,
            location: addForm.newLocation,
            workMode: addForm.newWorkMode,
            deadline: addForm.newDeadline,
            source: 'User Pasted',
            rawDescription:
              addForm.newDescription ||
              `${addForm.newTitle} at ${addForm.newCompany}.`,
          },
          projects
        );
        const saved = addPastedVacancy({ ...vacancy, addToTracker: false });
        targetVacancyId = saved.id;
      } catch {
        setAddError('Could not parse pasted vacancy details.');
        setIsSubmittingAdd(false);
        return;
      } finally {
        setIsSubmittingAdd(false);
      }
    } else if (!targetVacancyId) {
      setAddError('Please select a vacancy or paste a new one.');
      return;
    }

    addApplication({
      vacancyId: targetVacancyId,
      stage: addForm.stage,
      dueDate: addForm.dueDate,
      nextAction:
        addForm.nextAction.trim() || 'Review requirements checklist',
      notes: addForm.notes.trim(),
      externalSubmissionConfirmed:
        addForm.stage === 'applied' && addForm.externalSubmissionConfirmed,
    });

    const vac = vacanciesById[targetVacancyId];
    setIsAddOpen(false);
    setFeedbackBanner({
      tone: 'mint',
      message: `Added ${
        vac ? `${vac.title} (${vac.company})` : addForm.newTitle || 'application'
      } to ${getStageMeta(addForm.stage).label}.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-[#0F1E2E]">
            Application tracker
          </h1>
          <p className="text-sm text-[#475569]">
            Monitor application stages, next deadlines, and requirement evidence
            coverage. Moving to Applied requires your external submission
            confirmation.
          </p>
        </div>

        <Button onClick={openAddDialog} className="shrink-0 gap-1.5">
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add application</span>
        </Button>
      </div>

      {/* Inline Feedback Banner */}
      {feedbackBanner && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3 text-sm text-[#065F46]"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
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

      {/* Toolbar: Board / List Switcher + Filter */}
      <Card>
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Tracker view switcher"
              className="inline-flex rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] p-1"
            >
              <button
                type="button"
                aria-pressed={viewMode === 'board'}
                onClick={() => setViewMode('board')}
                className={
                  viewMode === 'board'
                    ? 'inline-flex items-center gap-1.5 rounded-md bg-white px-3 py-1.5 text-xs font-medium text-[#0F1E2E] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5246]'
                    : 'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-[#475569] hover:text-[#0F1E2E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5246]'
                }
              >
                <Kanban className="h-3.5 w-3.5" />
                Board
              </button>
              <button
                type="button"
                aria-pressed={viewMode === 'list'}
                onClick={() => setViewMode('list')}
                className={
                  viewMode === 'list'
                    ? 'inline-flex items-center gap-1.5 rounded-md bg-white px-3 py-1.5 text-xs font-medium text-[#0F1E2E] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5246]'
                    : 'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-[#475569] hover:text-[#0F1E2E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5246]'
                }
              >
                <List className="h-3.5 w-3.5" />
                List
              </button>
            </div>

            <span className="text-xs text-[#64748B] tabular-nums">
              Showing {filteredApplications.length} of{' '}
              {enrichedApplications.length} applications
            </span>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <Input
                aria-label="Filter applications"
                placeholder="Filter role, company, or action..."
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                className="h-9 pl-9 text-xs"
              />
            </div>

            <div className="w-full sm:w-44">
              <Select value={stageFilter} onValueChange={setStageFilter}>
                <SelectTrigger
                  aria-label="Filter by stage"
                  className="h-9 text-xs"
                >
                  <div className="flex items-center gap-1.5">
                    <Filter className="h-3.5 w-3.5 text-[#64748B]" />
                    <SelectValue placeholder="All stages" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All stages</SelectItem>
                  {TRACKER_STAGES.map((stage) => (
                    <SelectItem key={stage.id} value={stage.id}>
                      {stage.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content: Board or List View */}
      {viewMode === 'board' ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {TRACKER_STAGES.map((stage) => {
            const items = applicationsByStage[stage.id] || [];
            return (
              <section
                key={stage.id}
                aria-label={`${stage.label} column`}
                className="flex flex-col rounded-xl border border-[#E2E8F0] bg-[#F1F5F9]/60 p-3"
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold text-[#0F1E2E]">
                      {stage.label}
                    </h2>
                    <Badge
                      variant={stage.badgeVariant}
                      className="tabular-nums"
                    >
                      {items.length}
                    </Badge>
                  </div>
                </div>

                <div className="flex flex-1 flex-col gap-3">
                  {items.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-[#CBD5E1] bg-white/70 p-4 text-center text-xs text-[#64748B]">
                      No applications in {stage.label}.
                    </div>
                  ) : (
                    items.map((item) => {
                      const dueDays = computeDaysRemaining(
                        item.dueDate || item.vacancy.deadline
                      );
                      return (
                        <Card
                          key={item.id}
                          className="border-[#E2E8F0] bg-white shadow-sm"
                        >
                          <CardHeader className="space-y-2 p-4 pb-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <CardTitle className="text-sm leading-snug">
                                  {item.vacancy.title}
                                </CardTitle>
                                <CardDescription className="text-xs font-medium text-[#475569]">
                                  {item.vacancy.company}
                                </CardDescription>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                              <Badge
                                variant="mint"
                                className="text-[11px] tabular-nums"
                              >
                                {item.evidencePillLabel}
                              </Badge>
                              <Badge
                                variant={dueDays <= 7 ? 'amber' : 'slate'}
                                className="text-[11px] tabular-nums"
                              >
                                Due {formatMonthDay(item.dueDate)}
                              </Badge>
                              {item.stage === 'applied' &&
                                item.externalSubmissionConfirmed && (
                                  <Badge
                                    variant="mint"
                                    className="text-[11px]"
                                  >
                                    Submitted
                                  </Badge>
                                )}
                            </div>
                          </CardHeader>

                          <CardContent className="space-y-3 p-4 pt-1">
                            <div className="flex items-center gap-1.5 text-[11px] text-[#64748B]">
                              <MapPin className="h-3 w-3 shrink-0" />
                              <span>
                                {item.vacancy.location} ·{' '}
                                {item.vacancy.workMode}
                              </span>
                            </div>

                            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 text-xs">
                              <p className="font-medium text-[#0F1E2E]">
                                {item.nextAction}
                              </p>
                              {item.notes && (
                                <p className="mt-1 text-[11px] text-[#64748B]">
                                  {item.notes}
                                </p>
                              )}
                            </div>

                            {/* Accessible Stage Move Control */}
                            <div className="space-y-1">
                              <label
                                htmlFor={`stage-select-${item.id}`}
                                className="text-[11px] font-medium text-[#64748B]"
                              >
                                Move stage
                              </label>
                              <Select
                                value={item.stage}
                                onValueChange={(nextStage) =>
                                  handleStageSelectChange(item, nextStage)
                                }
                              >
                                <SelectTrigger
                                  id={`stage-select-${item.id}`}
                                  aria-label={`Move stage for ${item.vacancy.title}`}
                                  className="h-8 text-xs"
                                >
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {TRACKER_STAGES.map((st) => (
                                    <SelectItem key={st.id} value={st.id}>
                                      {st.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>

                            {/* Direct Action Links */}
                            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-2.5 text-xs">
                              <Link
                                href={`/drafts?vacancyId=${encodeURIComponent(
                                  item.vacancyId
                                )}`}
                                className="font-medium text-[#0F5246] hover:underline"
                              >
                                Open draft
                              </Link>
                              {item.stage === 'interview' ? (
                                <Link
                                  href="/interview"
                                  className="font-medium text-[#0F1E2E] hover:underline"
                                >
                                  Prepare for interview
                                </Link>
                              ) : (
                                <Link
                                  href={`/matches?vacancyId=${encodeURIComponent(
                                    item.vacancyId
                                  )}`}
                                  className="text-[#475569] hover:text-[#0F1E2E] hover:underline"
                                >
                                  View match
                                </Link>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })
                  )}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        /* List View */
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Applications list</CardTitle>
            <CardDescription>
              Switch stages cleanly from the dropdown; moving into Applied opens
              the external submission confirmation gate.
            </CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto p-0">
            {filteredApplications.length === 0 ? (
              <div className="p-6 text-center text-sm text-[#64748B]">
                No applications match your current filter.
              </div>
            ) : (
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-y border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    <th className="px-4 py-3">Role &amp; Company</th>
                    <th className="px-4 py-3">Stage</th>
                    <th className="px-4 py-3">Evidence coverage</th>
                    <th className="px-4 py-3">Due / Deadline</th>
                    <th className="px-4 py-3">Next action</th>
                    <th className="px-4 py-3 text-right">Links</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {filteredApplications.map((item) => {
                    const stageMeta = getStageMeta(item.stage);
                    return (
                      <tr key={item.id} className="hover:bg-[#F8FAFC]/80">
                        <td className="px-4 py-3.5 align-top">
                          <p className="font-semibold text-[#0F1E2E]">
                            {item.vacancy.title}
                          </p>
                          <p className="text-xs text-[#475569]">
                            {item.vacancy.company} · {item.vacancy.location}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 align-top">
                          <div className="w-36 space-y-1.5">
                            <Select
                              value={item.stage}
                              onValueChange={(nextStage) =>
                                handleStageSelectChange(item, nextStage)
                              }
                            >
                              <SelectTrigger
                                aria-label={`Move stage for ${item.vacancy.title}`}
                                className="h-8 text-xs"
                              >
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {TRACKER_STAGES.map((st) => (
                                  <SelectItem key={st.id} value={st.id}>
                                    {st.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <Badge variant={stageMeta.badgeVariant}>
                              {stageMeta.label}
                            </Badge>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 align-top">
                          <Badge variant="mint" className="tabular-nums">
                            {item.evidencePillLabel}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5 align-top text-xs tabular-nums">
                          <p className="font-medium text-[#0F1E2E]">
                            {formatShortDate(item.dueDate)}
                          </p>
                          <p className="text-[#64748B]">
                            Vacancy: {formatMonthDay(item.vacancy.deadline)}
                          </p>
                        </td>
                        <td className="max-w-xs px-4 py-3.5 align-top text-xs text-[#475569]">
                          {item.nextAction}
                        </td>
                        <td className="px-4 py-3.5 text-right align-top text-xs">
                          <div className="flex flex-col items-end gap-1">
                            <Link
                              href={`/drafts?vacancyId=${encodeURIComponent(
                                item.vacancyId
                              )}`}
                              className="font-medium text-[#0F5246] hover:underline"
                            >
                              Open draft
                            </Link>
                            {item.stage === 'interview' && (
                              <Link
                                href="/interview"
                                className="font-medium text-[#0F1E2E] hover:underline"
                              >
                                Prepare for interview
                              </Link>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      )}

      {/* Upcoming Actions Panel */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base">Upcoming actions</CardTitle>
              <CardDescription>
                Prioritized by nearest due date with direct links into your
                drafts and interview practice.
              </CardDescription>
            </div>
            <Badge variant="slate" className="tabular-nums">
              {upcomingActions.length} scheduled
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {upcomingActions.length === 0 ? (
            <p className="text-sm text-[#64748B]">
              No upcoming actions yet. Click &ldquo;+ Add application&rdquo; to
              track a role.
            </p>
          ) : (
            upcomingActions.map((item) => {
              const stageMeta = getStageMeta(item.stage);
              const isInterview = item.stage === 'interview';
              return (
                <div
                  key={`action-${item.id}`}
                  className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex shrink-0 flex-col items-center justify-center rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-center tabular-nums">
                      <Calendar className="mb-0.5 h-3.5 w-3.5 text-[#0F5246]" />
                      <span className="text-xs font-semibold text-[#0F1E2E]">
                        {formatMonthDay(item.dueDate)}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[#0F1E2E]">
                          {item.vacancy.title}
                        </span>
                        <span className="text-xs text-[#64748B]">
                          · {item.vacancy.company}
                        </span>
                        <Badge variant={stageMeta.badgeVariant}>
                          {stageMeta.label}
                        </Badge>
                      </div>
                      <p className="text-xs text-[#475569]">{item.nextAction}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                    <Link
                      href={`/drafts?vacancyId=${encodeURIComponent(
                        item.vacancyId
                      )}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#0F1E2E] transition-colors hover:bg-[#F1F5F9]"
                    >
                      {item.stage === 'preparing' ? 'Review draft' : 'Open draft'}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>

                    {isInterview && (
                      <Link
                        href="/interview"
                        className="inline-flex items-center gap-1 rounded-lg bg-[#0F5246] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#115E59]"
                      >
                        Prepare for interview
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* + Add Application Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <Badge variant="mint">
                <ClipboardCheck className="h-3.5 w-3.5" />
                Manual tracker entry
              </Badge>
            </div>
            <DialogTitle>Add application to tracker</DialogTitle>
            <DialogDescription>
              Select an existing vacancy from your workspace or paste a new role
              description to track its preparation and submission stage.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAddSubmit} className="space-y-4">
            <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] p-1">
              <button
                type="button"
                onClick={() =>
                  setAddForm((prev) => ({ ...prev, vacancyMode: 'existing' }))
                }
                className={
                  addForm.vacancyMode === 'existing'
                    ? 'rounded-md bg-white px-3 py-1.5 text-xs font-medium text-[#0F1E2E] shadow-sm'
                    : 'rounded-md px-3 py-1.5 text-xs font-medium text-[#475569]'
                }
              >
                Existing vacancy
              </button>
              <button
                type="button"
                onClick={() =>
                  setAddForm((prev) => ({ ...prev, vacancyMode: 'paste' }))
                }
                className={
                  addForm.vacancyMode === 'paste'
                    ? 'rounded-md bg-white px-3 py-1.5 text-xs font-medium text-[#0F1E2E] shadow-sm'
                    : 'rounded-md px-3 py-1.5 text-xs font-medium text-[#475569]'
                }
              >
                Paste new vacancy
              </button>
            </div>

            {addForm.vacancyMode === 'existing' ? (
              <div className="space-y-1.5">
                <label
                  htmlFor="add-app-vacancy"
                  className="text-xs font-medium text-[#0F1E2E]"
                >
                  Vacancy
                </label>
                <Select
                  value={addForm.vacancyId}
                  onValueChange={(val) =>
                    setAddForm((prev) => ({ ...prev, vacancyId: val }))
                  }
                >
                  <SelectTrigger id="add-app-vacancy">
                    <SelectValue placeholder="Choose a vacancy" />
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
            ) : (
              <div className="space-y-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label
                      htmlFor="add-new-title"
                      className="text-xs font-medium text-[#0F1E2E]"
                    >
                      Role title
                    </label>
                    <Input
                      id="add-new-title"
                      placeholder="e.g. Junior Backend Intern"
                      value={addForm.newTitle}
                      onChange={(e) =>
                        setAddForm((prev) => ({
                          ...prev,
                          newTitle: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="add-new-company"
                      className="text-xs font-medium text-[#0F1E2E]"
                    >
                      Company
                    </label>
                    <Input
                      id="add-new-company"
                      placeholder="e.g. Sutlej Tech"
                      value={addForm.newCompany}
                      onChange={(e) =>
                        setAddForm((prev) => ({
                          ...prev,
                          newCompany: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label
                    htmlFor="add-new-desc"
                    className="text-xs font-medium text-[#0F1E2E]"
                  >
                    Pasted job description (optional)
                  </label>
                  <Textarea
                    id="add-new-desc"
                    rows={3}
                    placeholder="Paste required/preferred skills from the job board..."
                    value={addForm.newDescription}
                    onChange={(e) =>
                      setAddForm((prev) => ({
                        ...prev,
                        newDescription: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="add-app-stage"
                  className="text-xs font-medium text-[#0F1E2E]"
                >
                  Initial stage
                </label>
                <Select
                  value={addForm.stage}
                  onValueChange={(val) =>
                    setAddForm((prev) => ({
                      ...prev,
                      stage: val,
                      externalSubmissionConfirmed:
                        val === 'applied'
                          ? prev.externalSubmissionConfirmed
                          : false,
                    }))
                  }
                >
                  <SelectTrigger id="add-app-stage">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TRACKER_STAGES.map((st) => (
                      <SelectItem key={st.id} value={st.id}>
                        {st.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="add-app-duedate"
                  className="text-xs font-medium text-[#0F1E2E]"
                >
                  Due date
                </label>
                <Input
                  id="add-app-duedate"
                  type="date"
                  className="tabular-nums"
                  value={addForm.dueDate}
                  onChange={(e) =>
                    setAddForm((prev) => ({ ...prev, dueDate: e.target.value }))
                  }
                />
              </div>
            </div>

            {addForm.stage === 'applied' && (
              <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs leading-relaxed text-[#0F1E2E]">
                <Checkbox
                  id="add-app-external-confirm"
                  checked={addForm.externalSubmissionConfirmed}
                  onCheckedChange={(val) =>
                    setAddForm((prev) => ({
                      ...prev,
                      externalSubmissionConfirmed: Boolean(val),
                    }))
                  }
                  className="mt-0.5"
                />
                <span>
                  I confirm I personally submitted this application on the
                  employer&apos;s portal or via email (CareerPilot AI never
                  auto-submits).
                </span>
              </label>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="add-app-nextaction"
                className="text-xs font-medium text-[#0F1E2E]"
              >
                Next action
              </label>
              <Input
                id="add-app-nextaction"
                placeholder="e.g. Approve CV diff and submit via careers form"
                value={addForm.nextAction}
                onChange={(e) =>
                  setAddForm((prev) => ({
                    ...prev,
                    nextAction: e.target.value,
                  }))
                }
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="add-app-notes"
                className="text-xs font-medium text-[#0F1E2E]"
              >
                Notes
              </label>
              <Textarea
                id="add-app-notes"
                rows={2}
                placeholder="Campus contact, office location, or submission reference..."
                value={addForm.notes}
                onChange={(e) =>
                  setAddForm((prev) => ({ ...prev, notes: e.target.value }))
                }
              />
            </div>

            {addError && (
              <p
                role="alert"
                className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B]"
              >
                {addError}
              </p>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmittingAdd}>
                {isSubmittingAdd ? 'Adding...' : 'Add to tracker'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Mandatory External Submission Confirmation Modal */}
      <Dialog
        open={Boolean(pendingAppliedMove)}
        onOpenChange={(open) => {
          if (!open) {
            setPendingAppliedMove(null);
            setExternalConfirmedChecked(false);
          }
        }}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <Badge variant="mint">
                <ShieldCheck className="h-3.5 w-3.5" />
                External submission gate
              </Badge>
            </div>
            <DialogTitle>Confirm external application submission</DialogTitle>
            <DialogDescription>
              You are moving{' '}
              <strong>
                {pendingAppliedMove?.title} at {pendingAppliedMove?.company}
              </strong>{' '}
              into <strong>Applied</strong>. CareerPilot AI never submits
              applications automatically or scrapes external portals.
            </DialogDescription>
          </DialogHeader>

          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs leading-relaxed text-[#0F1E2E]">
            <Checkbox
              id="external-submission-confirm-checkbox"
              checked={externalConfirmedChecked}
              onCheckedChange={(val) =>
                setExternalConfirmedChecked(Boolean(val))
              }
              className="mt-0.5"
            />
            <span>
              I confirm I personally submitted this application on the
              employer&apos;s portal or via email.
            </span>
          </label>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setPendingAppliedMove(null);
                setExternalConfirmedChecked(false);
              }}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={!externalConfirmedChecked}
              onClick={handleConfirmExternalSubmission}
              className="gap-1.5"
            >
              <CheckCircle2 className="h-4 w-4" />
              Confirm external submission
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
