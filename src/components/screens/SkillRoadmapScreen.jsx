'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Compass,
  FolderPlus,
  Layers,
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
import { Checkbox } from '@/components/ui/checkbox';
import { useCareerData } from '@/hooks/useCareerData';
import { cn } from '@/lib/utils';

const STATUS_BADGE_MAP = {
  not_started: { label: 'Not started', variant: 'slate' },
  in_progress: { label: 'In progress', variant: 'amber' },
  completed: { label: 'Completed', variant: 'mint' },
};

export function SkillRoadmapScreen({ initialData = null }) {
  const { skillRoadmapGaps, toggleRoadmapStep, activeProjects, vacancies } =
    useCareerData(initialData);

  const gapItems = skillRoadmapGaps || [];
  const unresolvedCount = gapItems.filter(
    (item) => !item.isCurrentlyEvidenced
  ).length;
  const evidencedCount = gapItems.filter(
    (item) => item.isCurrentlyEvidenced
  ).length;
  const completedMilestones = gapItems.filter(
    (item) => item.milestone?.status === 'completed'
  ).length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F1E2E]">
            Skill roadmap
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Recurring skill gaps ranked by how many saved vacancies ask for
            them, paired with free learning steps.
          </p>
        </div>

        <Link href="/projects">
          <Button className="gap-2">
            <FolderPlus className="h-4 w-4" />
            <span>Add evidence project</span>
          </Button>
        </Link>
      </div>

      {/* Overview KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#64748B]">
              Recurring skill gaps
            </p>
            <p className="mt-2 text-2xl font-bold text-[#0F1E2E] tabular-nums">
              {unresolvedCount}
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              Across {vacancies.length} tracked vacancies
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#64748B]">
              Evidenced by projects
            </p>
            <p className="mt-2 text-2xl font-bold text-[#065F46] tabular-nums">
              {evidencedCount}
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              Backed by {activeProjects.length} active project
              {activeProjects.length === 1 ? '' : 's'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#64748B]">
              Milestones completed
            </p>
            <p className="mt-2 text-2xl font-bold text-[#0F1E2E] tabular-nums">
              {completedMilestones} of {gapItems.length}
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              Free documentation &amp; self-paced steps
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Governance Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 text-xs text-[#475569]">
        <Compass className="mt-0.5 h-4 w-4 shrink-0 text-[#0F5246]" />
        <p className="leading-relaxed">
          <strong className="font-semibold text-[#0F1E2E]">
            Free, transparent skill prioritization:
          </strong>{' '}
          Milestones link strictly to free official documentation and practice
          exercises — no paid course upsells, and closing a gap improves your
          evidence coverage without guaranteeing job offers.
        </p>
      </div>

      {/* Recurring Skill Gap List */}
      {gapItems.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-[#64748B]">
            All requirements across your current vacancies are already backed by
            confirmed active projects.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {gapItems.map((item) => {
            const milestone = item.milestone || {
              skillKey: item.skillKey,
              skillName: item.skillName,
              status: 'not_started',
              steps: [],
            };
            const steps = milestone.steps || [];
            const completedSteps = steps.filter((s) => s.completed).length;
            const statusMeta =
              STATUS_BADGE_MAP[milestone.status] ||
              STATUS_BADGE_MAP.not_started;

            const isHighFrequencyGap =
              !item.isCurrentlyEvidenced && item.frequencyCount >= 3;

            return (
              <Card key={item.skillKey}>
                <CardHeader className="pb-3">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="slate" className="tabular-nums">
                          <Layers className="h-3 w-3 text-[#0F5246]" />
                          Needed by {item.frequencyCount}{' '}
                          {item.frequencyCount === 1 ? 'vacancy' : 'vacancies'}
                        </Badge>

                        {item.isCurrentlyEvidenced ? (
                          <Badge variant="mint">
                            <CheckCircle2 className="h-3 w-3" />
                            Evidenced
                          </Badge>
                        ) : (
                          <Badge
                            variant={isHighFrequencyGap ? 'rose' : 'amber'}
                          >
                            Gap
                          </Badge>
                        )}

                        <Badge variant={statusMeta.variant}>
                          {statusMeta.label}
                        </Badge>
                      </div>

                      <CardTitle className="text-base sm:text-lg">
                        {item.skillName}
                      </CardTitle>
                      <CardDescription>
                        Milestone progress:{' '}
                        <span className="font-medium text-[#0F1E2E] tabular-nums">
                          {completedSteps} of {steps.length} steps
                        </span>
                      </CardDescription>
                    </div>

                    <Link
                      href="/projects"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F5246] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5246] rounded"
                    >
                      <span>Add project evidence</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Impacted Vacancies */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B]">
                      <Briefcase className="h-3.5 w-3.5" />
                      Impacted vacancies:
                    </span>
                    {item.impactedVacancies.map((vac) => (
                      <Link
                        key={vac.id}
                        href={`/matches?vacancyId=${encodeURIComponent(vac.id)}`}
                        className="inline-flex items-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#0F1E2E] transition-colors hover:border-[#0F5246] hover:text-[#0F5246]"
                      >
                        {vac.title} · {vac.company}
                      </Link>
                    ))}
                  </div>

                  {/* Milestone Step Checkboxes */}
                  <div className="divide-y divide-[#E2E8F0] rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]">
                    {steps.map((step) => {
                      const checkboxId = `roadmap-${item.skillKey}-${step.id}`;
                      return (
                        <div
                          key={step.id}
                          className="flex items-start gap-3 p-3.5"
                        >
                          <Checkbox
                            id={checkboxId}
                            checked={Boolean(step.completed)}
                            onCheckedChange={() =>
                              toggleRoadmapStep(
                                item.skillKey,
                                step.id,
                                milestone
                              )
                            }
                            className="mt-0.5"
                          />
                          <div className="min-w-0 flex-1 space-y-1">
                            <label
                              htmlFor={checkboxId}
                              className={cn(
                                'block cursor-pointer text-sm font-medium leading-snug',
                                step.completed
                                  ? 'text-[#64748B] line-through'
                                  : 'text-[#0F1E2E]'
                              )}
                            >
                              {step.title}
                            </label>
                            {step.resourceNote && (
                              <p className="inline-flex items-center gap-1.5 text-xs text-[#475569]">
                                <BookOpen className="h-3.5 w-3.5 text-[#0F5246]" />
                                <span>{step.resourceNote}</span>
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
