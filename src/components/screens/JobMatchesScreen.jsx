'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  FileCode2,
  FolderGit2,
  HelpCircle,
  Info,
  MapPin,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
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
import { useCareerData } from '@/hooks/useCareerData';
import { computeDaysRemaining, formatShortDate } from '@/lib/utils';

function RequirementRow({ check, group }) {
  const isEvidenced = check.status === 'evidenced';
  const isEducation = check.skillKey === 'cs-degree';

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          {isEvidenced ? (
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]"
            >
              <CheckCircle2 className="h-4 w-4" />
            </span>
          ) : (
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]"
            >
              <HelpCircle className="h-4 w-4" />
            </span>
          )}

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-semibold text-[#0F1E2E]">{check.label}</p>
              <Badge variant={isEvidenced ? 'mint' : 'amber'}>
                {isEvidenced
                  ? 'Evidenced'
                  : group === 'preferred'
                  ? 'Preferred gap'
                  : 'Evidence needed'}
              </Badge>
            </div>

            {isEvidenced && check.citations?.length > 0 ? (
              <div className="space-y-2 pt-1">
                {check.citations.map((cit) => (
                  <div
                    key={`${check.id}-${cit.projectId}`}
                    className="rounded-lg border border-[#A7F3D0]/70 bg-[#ECFDF5]/50 p-2.5 text-xs"
                  >
                    <p className="font-semibold text-[#065F46]">
                      Cited evidence: {cit.projectTitle}
                    </p>
                    <p className="mt-0.5 text-[#334155]">{cit.excerpt}</p>
                    {cit.fileNames?.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        {cit.fileNames.map((fileName) => (
                          <span
                            key={fileName}
                            className="inline-flex items-center gap-1 rounded border border-[#A7F3D0] bg-white px-2 py-0.5 font-mono text-[11px] text-[#065F46]"
                          >
                            <FileCode2 className="h-3 w-3" />
                            {fileName}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-2 pt-1">
                <p className="text-xs leading-relaxed text-[#475569]">
                  {check.gapPrompt ||
                    'No confirmed project artifact currently covers this requirement.'}
                </p>
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  {isEducation ? (
                    <Link
                      href="/cv-review"
                      className="inline-flex items-center gap-1 font-semibold text-[#0F5246] hover:underline"
                    >
                      <span>Confirm CV education details</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  ) : (
                    <>
                      <Link
                        href="/projects"
                        className="inline-flex items-center gap-1 font-semibold text-[#0F5246] hover:underline"
                      >
                        <span>Add or enable project evidence</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                      <Link
                        href="/roadmap"
                        className="inline-flex items-center gap-1 font-semibold text-[#B45309] hover:underline"
                      >
                        <span>Practice in Skill roadmap</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function JobMatchesScreen({ initialData, initialVacancyId = null }) {
  const { vacancies, vacancyMatchesById, setPasteVacancyOpen } =
    useCareerData(initialData);

  const [selectedVacancyId, setSelectedVacancyId] = React.useState(() => {
    if (
      initialVacancyId &&
      (vacancies || []).some((v) => v.id === initialVacancyId)
    ) {
      return initialVacancyId;
    }
    return vacancies?.[0]?.id || 'vac-loomline';
  });

  const [originalDialogOpen, setOriginalDialogOpen] = React.useState(false);

  React.useEffect(() => {
    if (
      initialVacancyId &&
      (vacancies || []).some((v) => v.id === initialVacancyId)
    ) {
      setSelectedVacancyId(initialVacancyId);
    }
  }, [initialVacancyId, vacancies]);

  React.useEffect(() => {
    if (!vacancies || vacancies.length === 0) return;
    if (!vacancies.some((v) => v.id === selectedVacancyId)) {
      setSelectedVacancyId(vacancies[0].id);
    }
  }, [vacancies, selectedVacancyId]);

  const selectedVacancy =
    (vacancies || []).find((v) => v.id === selectedVacancyId) ||
    vacancies?.[0] ||
    null;

  const match = selectedVacancy ? vacancyMatchesById[selectedVacancy.id] : null;
  const daysRemaining = selectedVacancy
    ? computeDaysRemaining(selectedVacancy.deadline)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header & Vacancy Switcher */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0F5246]">
            Stage 1 &amp; 3 · Discover &amp; Match
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0F1E2E] sm:text-3xl">
            Job matches
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Transparent requirement checklist grounded strictly in your confirmed CV and active project evidence.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="min-w-[240px] flex-1 sm:flex-initial">
            <Select
              value={selectedVacancy?.id || ''}
              onValueChange={setSelectedVacancyId}
            >
              <SelectTrigger aria-label="Select target vacancy">
                <SelectValue placeholder="Choose a vacancy" />
              </SelectTrigger>
              <SelectContent>
                {(vacancies || []).map((v) => (
                  <SelectItem key={v.id} value={v.id}>
                    {v.title} — {v.company}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            variant="outline"
            onClick={() => setPasteVacancyOpen(true)}
          >
            <Plus className="h-4 w-4" />
            <span>Paste a vacancy</span>
          </Button>

          {selectedVacancy && (
            <Link href={`/drafts?vacancyId=${encodeURIComponent(selectedVacancy.id)}`}>
              <Button>
                <span>Draft application</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          )}
        </div>
      </div>

      {selectedVacancy && match && (
        <>
          {/* Explainable Relevance Banner */}
          <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#0F5246]" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-[#0F1E2E] tabular-nums">
                      {match.summaryLabel}
                    </p>
                    <Badge variant="mint" className="tabular-nums">
                      {match.preferredEvidencedCount} of {match.totalPreferred} preferred evidenced
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-[#065F46]">
                    Relevance aid only: counts reflect verifiable requirement coverage from your active portfolio—never hiring probabilities or guarantees of selection.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Link href="/projects">
                  <Button variant="outline" size="sm" className="bg-white">
                    Manage project evidence
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {/* 2-Column Main Content */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left column: Requirement Checklist (8 cols) */}
            <div className="space-y-6 lg:col-span-8">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <CardTitle>Requirement checklist</CardTitle>
                      <CardDescription>
                        Every check below links directly to confirmed project artifacts or highlights what needs evidence.
                      </CardDescription>
                    </div>
                    <span className="text-xs font-semibold text-[#0F5246] tabular-nums">
                      {match.evidencedCount}/{match.totalRequired} required covered
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* REQUIRED Group */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xs font-bold uppercase tracking-[0.08em] text-[#0F1E2E]">
                        REQUIRED ({match.totalRequired})
                      </h2>
                    </div>
                    <div className="space-y-3">
                      {match.requiredChecks.map((check) => (
                        <RequirementRow
                          key={check.id}
                          check={check}
                          group="required"
                        />
                      ))}
                    </div>
                  </div>

                  {/* PREFERRED Group */}
                  <div className="space-y-3 border-t border-[#E2E8F0] pt-5">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xs font-bold uppercase tracking-[0.08em] text-[#64748B]">
                        PREFERRED ({match.totalPreferred})
                      </h2>
                    </div>
                    {match.preferredChecks.length === 0 ? (
                      <p className="rounded-lg border border-dashed border-[#CBD5E1] p-4 text-xs text-[#64748B]">
                        No separate preferred skills were listed in this vacancy description.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {match.preferredChecks.map((check) => (
                          <RequirementRow
                            key={check.id}
                            check={check}
                            group="preferred"
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right column: Vacancy details & Supporting projects (4 cols) */}
            <div className="space-y-4 lg:col-span-4">
              {/* Vacancy Details */}
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">
                      VACANCY DETAILS
                    </span>
                    <Badge variant="slate">{selectedVacancy.source}</Badge>
                  </div>
                  <CardTitle className="text-base">{selectedVacancy.title}</CardTitle>
                  <CardDescription className="flex items-center gap-1.5 text-xs">
                    <Building2 className="h-3.5 w-3.5 text-[#64748B]" />
                    <span>{selectedVacancy.company}</span>
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <dl className="space-y-2.5 text-xs">
                    <div className="flex items-center justify-between gap-2 border-b border-[#F1F5F9] pb-2">
                      <dt className="text-[#64748B]">Deadline</dt>
                      <dd className="font-semibold text-[#0F1E2E] tabular-nums inline-flex items-center gap-1">
                        <CalendarClock className="h-3.5 w-3.5 text-[#B45309]" />
                        {formatShortDate(selectedVacancy.deadline)} ({daysRemaining}d)
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2 border-b border-[#F1F5F9] pb-2">
                      <dt className="text-[#64748B]">Location</dt>
                      <dd className="font-medium text-[#0F1E2E] inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#64748B]" />
                        {selectedVacancy.location}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2 border-b border-[#F1F5F9] pb-2">
                      <dt className="text-[#64748B]">Work mode</dt>
                      <dd className="font-medium text-[#0F1E2E]">{selectedVacancy.workMode}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-[#64748B]">Listing source</dt>
                      <dd className="font-medium text-[#0F5246]">{selectedVacancy.source}</dd>
                    </div>
                  </dl>

                  <Button
                    variant="outline"
                    className="w-full justify-center gap-1.5"
                    onClick={() => setOriginalDialogOpen(true)}
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-[#475569]" />
                    <span>Open original vacancy</span>
                  </Button>
                </CardContent>
              </Card>

              {/* Project supporting this match */}
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-base">
                      Project supporting this match
                    </CardTitle>
                    <FolderGit2 className="h-4 w-4 text-[#0F5246]" />
                  </div>
                  <CardDescription>
                    Active portfolio evidence cited in this vacancy&apos;s checklist.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {match.supportingProjects.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-[#CBD5E1] p-4 text-xs text-[#64748B]">
                      No active projects currently match these requirements. Enable a project or add new evidence on{' '}
                      <Link href="/projects" className="font-semibold text-[#0F5246] hover:underline">
                        Project evidence
                      </Link>
                      .
                    </div>
                  ) : (
                    match.supportingProjects.map((project) => (
                      <div
                        key={project.id}
                        className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="mint">{project.status}</Badge>
                          <span className="text-[11px] text-[#64748B] tabular-nums">
                            {formatShortDate(project.confirmedDate)}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-[#0F1E2E]">
                          {project.title}
                        </p>
                        <p className="text-xs leading-relaxed text-[#475569]">
                          {project.verifiableResult}
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {(project.files || []).map((file) => (
                            <span
                              key={file.id}
                              className="rounded border border-[#E2E8F0] bg-white px-2 py-0.5 font-mono text-[11px] text-[#0F1E2E]"
                            >
                              {file.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))
                  )}

                  <Link
                    href="/projects"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F5246] hover:underline"
                  >
                    <span>Review or toggle projects</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Local Original Vacancy Dialog (Zero Restricted-Site Scraping) */}
          <Dialog open={originalDialogOpen} onOpenChange={setOriginalDialogOpen}>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="mint">{selectedVacancy.source}</Badge>
                  <Badge variant="slate">{selectedVacancy.workMode}</Badge>
                </div>
                <DialogTitle>
                  {selectedVacancy.title} — {selectedVacancy.company}
                </DialogTitle>
                <DialogDescription>
                  {selectedVacancy.sourceSummary ||
                    'Stored locally from permitted placement board or user-pasted text.'}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-3">
                <div className="flex items-start gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs text-[#475569]">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0F5246]" />
                  <span>
                    Lawful Third-Party Integration: CareerPilot displays the stored text you pasted or imported from permitted boards—never scraped from restricted sites.
                  </span>
                </div>

                <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">
                    Original vacancy text
                  </p>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#0F1E2E]">
                    {selectedVacancy.rawDescription}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between text-xs text-[#64748B] tabular-nums">
                  <span>Location: {selectedVacancy.location}</span>
                  <span>Deadline: {formatShortDate(selectedVacancy.deadline)}</span>
                </div>
              </div>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setOriginalDialogOpen(false)}
                >
                  Close
                </Button>
                <Link href={`/drafts?vacancyId=${encodeURIComponent(selectedVacancy.id)}`}>
                  <Button onClick={() => setOriginalDialogOpen(false)}>
                    <span>Continue to Draft application</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      )}
    </div>
  );
}
