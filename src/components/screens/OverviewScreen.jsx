'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  MapPin,
  Plus,
  Sparkles,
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
import { useCareerData } from '@/hooks/useCareerData';
import { formatShortDate } from '@/lib/utils';

const WORKFLOW_RIBBON_STEPS = [
  { id: 'discover', step: 1, label: 'Discover', detail: 'Vacancy intake', href: '/matches' },
  { id: 'diagnose', step: 2, label: 'Diagnose', detail: 'CV review', href: '/cv-review' },
  { id: 'match', step: 3, label: 'Match', detail: 'Project proof', href: '/projects' },
  { id: 'prepare', step: 4, label: 'Prepare', detail: 'Tailored drafts', href: '/drafts' },
  { id: 'approve', step: 5, label: 'Approve', detail: 'Human gate', href: '/tracker' },
  { id: 'improve', step: 6, label: 'Improve', detail: 'Skill roadmap', href: '/roadmap' },
];

export function OverviewScreen({ initialData }) {
  const {
    profile,
    vacancies,
    applications,
    activeProjects,
    vacancyMatchesById,
    overviewKpis,
    nextDeadlineSpotlight,
    setPasteVacancyOpen,
  } = useCareerData(initialData);

  const spotlightVacancy = nextDeadlineSpotlight?.vacancy;
  const spotlightMatch = nextDeadlineSpotlight?.match;
  const spotlightDays = nextDeadlineSpotlight?.daysRemaining ?? 0;

  const recentVacancies = (vacancies || []).slice(0, 4);
  const appStageByVacancy = React.useMemo(() => {
    const map = new Map();
    (applications || []).forEach((app) => {
      map.set(app.vacancyId, app.stage);
    });
    return map;
  }, [applications]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0F5246]">
            Internship search
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0F1E2E] sm:text-3xl">
            Overview
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Evidence-grounded readiness across your confirmed CV, project artifacts, and active internship applications.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/matches">
            <Button variant="outline">View matches</Button>
          </Link>
          <Button onClick={() => setPasteVacancyOpen(true)}>
            <Plus className="h-4 w-4" />
            <span>Paste a vacancy</span>
          </Button>
        </div>
      </div>

      {/* Compact 6-stage workflow ribbon */}
      <section aria-label="CareerPilot 6-stage workflow">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-3">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {WORKFLOW_RIBBON_STEPS.map((stage, idx) => (
              <Link
                key={stage.id}
                href={stage.href}
                className="group flex items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 transition-colors hover:border-[#0F5246]/40 hover:bg-[#ECFDF5]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5246] focus-visible:ring-offset-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0F1E2E] text-[11px] font-semibold text-white tabular-nums group-hover:bg-[#0F5246]">
                      {stage.step}
                    </span>
                    <span className="truncate text-xs font-semibold text-[#0F1E2E]">
                      {stage.label}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate pl-6 text-[11px] text-[#64748B]">
                    {stage.detail}
                  </p>
                </div>
                {idx < WORKFLOW_RIBBON_STEPS.length - 1 && (
                  <ArrowRight
                    aria-hidden="true"
                    className="hidden h-3.5 w-3.5 shrink-0 text-[#94A3B8] lg:block"
                  />
                )}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Dark Navy Next Deadline Spotlight */}
      {spotlightVacancy && (
        <section aria-label="Next deadline spotlight">
          <div className="rounded-2xl border border-[#1E293B] bg-[#0F1E2E] p-6 text-white shadow-sm">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0]/30 bg-[#0F5246] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#ECFDF5]">
                    NEXT DEADLINE
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-medium text-[#E2E8F0] tabular-nums">
                    <CalendarClock className="h-3.5 w-3.5 text-[#A7F3D0]" />
                    <span>
                      Due {formatShortDate(spotlightVacancy.deadline)} ({spotlightDays} days left)
                    </span>
                  </span>
                  <span className="inline-flex items-center rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-[#CBD5E1]">
                    {spotlightVacancy.source}
                  </span>
                </div>

                <div>
                  <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                    {spotlightVacancy.title} — {spotlightVacancy.company}
                  </h2>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#CBD5E1]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#94A3B8]" />
                      {spotlightVacancy.location} · {spotlightVacancy.workMode}
                    </span>
                    <span aria-hidden="true">•</span>
                    <span className="tabular-nums font-medium text-[#A7F3D0]">
                      {spotlightMatch?.summaryLabel || 'Requirement evidence evaluated'}
                    </span>
                  </p>
                </div>

                <p className="max-w-2xl text-xs leading-relaxed text-[#CBD5E1]">
                  Backed by {spotlightMatch?.supportingProjects?.length || 0} active{' '}
                  {spotlightMatch?.supportingProjects?.length === 1 ? 'project' : 'projects'} (
                  {activeProjects.length} active in portfolio). Evidence count is a transparent requirement coverage aid—not a hiring probability.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 lg:shrink-0">
                <Link href={`/matches?vacancyId=${encodeURIComponent(spotlightVacancy.id)}`}>
                  <Button
                    variant="outline"
                    className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                  >
                    Inspect requirements
                  </Button>
                </Link>
                <Link href={`/drafts?vacancyId=${encodeURIComponent(spotlightVacancy.id)}`}>
                  <Button className="bg-[#0F5246] text-white hover:bg-[#115E59]">
                    <span>Continue draft</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Unconfirmed CV Prompt Banner */}
      {!profile?.confirmed ? (
        <div
          role="region"
          aria-label="CV confirmation reminder"
          className="flex flex-col gap-3 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" />
            <div>
              <p className="text-sm font-semibold text-[#0F1E2E]">
                Confirm your extracted CV details to unlock verified education evidence
              </p>
              <p className="mt-0.5 text-xs text-[#78350F]">
                <span className="font-medium">{profile?.cvFile?.fileName || 'Aisha-Khan-CV.pdf'}</span>{' '}
                is extracted and awaiting your human review before degree requirements count as verified across job matches and drafts.
              </p>
            </div>
          </div>
          <Link href="/cv-review" className="shrink-0">
            <Button size="sm" variant="outline" className="border-[#F59E0B] bg-white text-[#0F1E2E] hover:bg-[#FEF3C7]">
              <FileCheck2 className="h-3.5 w-3.5 text-[#B45309]" />
              <span>Review your CV</span>
            </Button>
          </Link>
        </div>
      ) : (
        <div
          role="status"
          className="flex flex-col gap-2 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-2.5 text-xs text-[#065F46]">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0F5246]" />
            <span>
              <strong className="font-semibold">CV profile confirmed:</strong>{' '}
              {profile.degree} at {profile.institution} is verified across your Job Matches and Drafts.
            </span>
          </div>
          <Link href="/cv-review" className="text-xs font-semibold text-[#0F5246] hover:underline">
            View CV details
          </Link>
        </div>
      )}

      {/* 3 KPI Cards */}
      <section aria-label="Search workspace metrics">
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardDescription className="text-xs font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                  Active applications
                </CardDescription>
                <Briefcase className="h-4 w-4 text-[#0F5246]" />
              </div>
              <CardTitle className="text-3xl font-bold tabular-nums text-[#0F1E2E]">
                {overviewKpis?.activeApplications ?? 0}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex items-center justify-between text-xs text-[#475569]">
                <span className="tabular-nums">
                  {overviewKpis?.draftsInReview ?? 0} drafts awaiting approval
                </span>
                <Link href="/tracker" className="font-medium text-[#0F5246] hover:underline">
                  Open tracker
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardDescription className="text-xs font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                  Upcoming deadlines
                </CardDescription>
                <CalendarClock className="h-4 w-4 text-[#B45309]" />
              </div>
              <CardTitle className="text-3xl font-bold tabular-nums text-[#0F1E2E]">
                {overviewKpis?.upcomingDeadlines ?? 0}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex items-center justify-between text-xs text-[#475569]">
                <span>Open roles within 45 days</span>
                <Link href="/matches" className="font-medium text-[#0F5246] hover:underline">
                  View roles
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardDescription className="text-xs font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                  Scheduled interviews
                </CardDescription>
                <ClipboardCheck className="h-4 w-4 text-[#0F5246]" />
              </div>
              <CardTitle className="text-3xl font-bold tabular-nums text-[#0F1E2E]">
                {overviewKpis?.scheduledInterviews ?? 0}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex items-center justify-between text-xs text-[#475569]">
                <span>Grounded in {activeProjects.length} active projects</span>
                <Link href="/interview" className="font-medium text-[#0F5246] hover:underline">
                  Practice lab
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Recent Job Matches */}
      <Card>
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Recent job matches</CardTitle>
            <CardDescription>
              Explainable requirement coverage based on your confirmed CV and projects toggled on for applications.
            </CardDescription>
          </div>
          <Link href="/matches">
            <Button variant="outline" size="sm" className="gap-1.5">
              <span>View all matches</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="space-y-3">
          {recentVacancies.map((vacancy) => {
            const match = vacancyMatchesById[vacancy.id];
            const stage = appStageByVacancy.get(vacancy.id);
            const allRequiredMet =
              match && match.totalRequired > 0 && match.evidencedCount === match.totalRequired;

            return (
              <div
                key={vacancy.id}
                className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/60 p-4 transition-colors hover:bg-white sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/matches?vacancyId=${encodeURIComponent(vacancy.id)}`}
                      className="text-sm font-semibold text-[#0F1E2E] hover:text-[#0F5246] hover:underline"
                    >
                      {vacancy.title}
                    </Link>
                    <Badge variant="slate">{vacancy.workMode}</Badge>
                    {stage && (
                      <Badge variant={stage === 'interview' || stage === 'applied' ? 'mint' : 'amber'}>
                        {stage.charAt(0).toUpperCase() + stage.slice(1)}
                      </Badge>
                    )}
                    {vacancy.isUserPasted && (
                      <Badge variant="mint" className="gap-1">
                        <Sparkles className="h-3 w-3" />
                        Pasted
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-[#475569]">
                    {vacancy.company} · {vacancy.location} ·{' '}
                    <span className="tabular-nums">Deadline {formatShortDate(vacancy.deadline)}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 sm:shrink-0">
                  <Badge
                    variant={allRequiredMet ? 'mint' : 'amber'}
                    className="tabular-nums"
                  >
                    {match?.summaryLabel || '0 of 0 requirements evidenced'}
                  </Badge>
                  <Link href={`/matches?vacancyId=${encodeURIComponent(vacancy.id)}`}>
                    <Button variant="outline" size="sm">
                      Inspect match
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
