'use client';

import * as React from 'react';
import {
  Building2,
  Check,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { GOVERNANCE_PRINCIPLES, PLANS_CATALOG } from '@/data/mockDataset';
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
import { Input } from '@/components/ui/input';
import { useCareerData } from '@/hooks/useCareerData';
import { submitCohortInquiry } from '@/services/careerService';
import { cn } from '@/lib/utils';

const PRINCIPLE_CONTROL_MAP = {
  'data-minimization': 'Review your CV · Extracted profile fields',
  'informed-consent': 'Recruiter Messages · Per-message consent gate',
  transparency: 'Job Matches · Requirement citation checklists',
  accuracy: 'Application Drafts · Zero fabricated metrics guard',
  'user-control': 'Tracker & Drafts · Explicit human approval modals',
  'security-by-design': 'Trust & Governance · Local browser persistence',
  accessibility: 'App Shell · Keyboard focus rings & tabular numbers',
  'lawful-integration': 'Paste Vacancy · User-pasted & permitted feeds only',
};

export function PlansPricingScreen({ initialData = null }) {
  const {
    governance,
    selectPlan,
    submitCohortInquiryState,
    setGovernanceOpen,
  } = useCareerData(initialData);

  const activePlanId = governance?.activePlanId || 'free';
  const savedInquiry = governance?.cohortInquiry || {
    submitted: false,
    institution: '',
    contactEmail: '',
  };

  const [institution, setInstitution] = React.useState(
    savedInquiry.institution || ''
  );
  const [contactEmail, setContactEmail] = React.useState(
    savedInquiry.contactEmail || ''
  );
  const [inquiryResult, setInquiryResult] = React.useState(null);
  const [inquiryError, setInquiryError] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (savedInquiry.submitted) {
      setInstitution(savedInquiry.institution || '');
      setContactEmail(savedInquiry.contactEmail || '');
    }
  }, [
    savedInquiry.submitted,
    savedInquiry.institution,
    savedInquiry.contactEmail,
  ]);

  const handleCohortSubmit = async (e) => {
    e.preventDefault();
    setInquiryError('');
    setIsSubmitting(true);
    try {
      const result = await submitCohortInquiry({
        institution,
        contactEmail,
      });
      submitCohortInquiryState({
        institution: result.institution,
        contactEmail: result.contactEmail,
      });
      setInquiryResult(result);
    } catch (err) {
      setInquiryError(
        err?.message || 'Please enter both institution name and contact email.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F1E2E]">
            Plans and pricing
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Student-friendly plans in Pakistani Rupees (PKR). Built to support
            preparation quality — never selling job placement guarantees.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setGovernanceOpen(true)}
          className="gap-1.5 self-start sm:self-auto"
        >
          <ShieldCheck className="h-4 w-4 text-[#0F5246]" />
          <span>Open Trust &amp; Governance</span>
        </Button>
      </div>

      {/* 4 PKR Plan Cards */}
      <section aria-label="Student subscription plans">
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {PLANS_CATALOG.map((plan) => {
            const isSelected = activePlanId === plan.id;
            return (
              <Card
                key={plan.id}
                className={cn(
                  'flex flex-col justify-between transition-shadow',
                  isSelected
                    ? 'border-2 border-[#0F5246] shadow-md'
                    : 'border-[#E2E8F0]'
                )}
              >
                <div>
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle className="text-lg">{plan.name}</CardTitle>
                      {isSelected ? (
                        <Badge variant="mint">Active plan</Badge>
                      ) : (
                        <Badge variant="slate">{plan.badge}</Badge>
                      )}
                    </div>

                    <div className="mt-3 flex items-baseline gap-1">
                      <span className="text-2xl font-bold tracking-tight text-[#0F1E2E] tabular-nums">
                        {plan.pricePkr}
                      </span>
                      <span className="text-xs text-[#64748B]">
                        {plan.period}
                      </span>
                    </div>

                    <CardDescription className="pt-1">
                      {plan.tagline}
                    </CardDescription>
                  </CardHeader>

                  <CardContent>
                    <ul className="space-y-2.5 text-xs text-[#334155]">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F5246]" />
                          <span className="leading-relaxed">{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </div>

                <CardFooter className="border-t border-[#E2E8F0] pt-4">
                  <Button
                    variant={isSelected ? 'secondary' : 'default'}
                    onClick={() => selectPlan(plan.id)}
                    aria-pressed={isSelected}
                    className="w-full gap-1.5"
                  >
                    {isSelected ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-[#0F5246]" />
                        <span>Selected plan</span>
                      </>
                    ) : (
                      <span>Select plan</span>
                    )}
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Institutional Cohort Option + 8 Governance Principles */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Institutional Cohort Form */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Badge variant="slate">
                <Building2 className="h-3 w-3 text-[#0F5246]" />
                Universities &amp; Career Centers
              </Badge>
            </div>
            <CardTitle className="mt-1">Institutional Cohort Option</CardTitle>
            <CardDescription>
              Designed for CS departments and placement cells (such as GCUF,
              Faisalabad) sponsoring final-year student cohorts with transparent
              readiness tracking.
            </CardDescription>
          </CardHeader>

          <CardContent>
            {savedInquiry.submitted ? (
              <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-4 space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#065F46]">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Cohort inquiry recorded</span>
                </div>
                <p className="text-xs leading-relaxed text-[#065F46]">
                  Submitted for{' '}
                  <strong className="font-semibold">
                    {savedInquiry.institution}
                  </strong>{' '}
                  ({savedInquiry.contactEmail}).
                  {inquiryResult?.referenceCode
                    ? ` Reference: ${inquiryResult.referenceCode}.`
                    : ''}
                </p>
                <p className="text-[11px] text-[#047857]">
                  Prototype note: stored locally in your Career Context Graph
                  without external network transmission.
                </p>
              </div>
            ) : null}

            <form
              onSubmit={handleCohortSubmit}
              className={cn('space-y-4', savedInquiry.submitted && 'mt-4')}
            >
              <div className="space-y-1.5">
                <label
                  htmlFor="cohort-institution"
                  className="text-xs font-medium text-[#0F1E2E]"
                >
                  University or career center name
                </label>
                <Input
                  id="cohort-institution"
                  placeholder="e.g., GCUF Career Placement Office, Faisalabad"
                  value={institution}
                  onChange={(e) => {
                    setInstitution(e.target.value);
                    setInquiryError('');
                  }}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="cohort-email"
                  className="text-xs font-medium text-[#0F1E2E]"
                >
                  Official contact email
                </label>
                <Input
                  id="cohort-email"
                  type="email"
                  placeholder="e.g., placements@gcuf.edu.pk"
                  value={contactEmail}
                  onChange={(e) => {
                    setContactEmail(e.target.value);
                    setInquiryError('');
                  }}
                />
              </div>

              {inquiryError && (
                <p className="text-xs font-medium text-[#991B1B]">
                  {inquiryError}
                </p>
              )}

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full gap-2"
              >
                <Sparkles className="h-4 w-4" />
                <span>
                  {savedInquiry.submitted
                    ? 'Update cohort inquiry'
                    : 'Request institutional cohort pack'}
                </span>
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Dedicated 8 Governance Principles Transparency Card */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#0F5246]" />
                <CardTitle>8 Governance Principles</CardTitle>
              </div>
              <Badge variant="mint">Built-in guardrails</Badge>
            </div>
            <CardDescription>
              Every CareerPilot AI tier operates under the same non-negotiable
              ethical standards — no paywall removes safety checks or user
              approval gates.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2">
              {GOVERNANCE_PRINCIPLES.map((principle, idx) => (
                <div
                  key={principle.id}
                  className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#0F1E2E]">
                      <span className="mr-1.5 text-[#0F5246] tabular-nums">
                        {idx + 1}.
                      </span>
                      {principle.title}
                    </p>
                  </div>
                  <p className="text-xs leading-relaxed text-[#475569]">
                    {principle.description}
                  </p>
                  {PRINCIPLE_CONTROL_MAP[principle.id] && (
                    <p className="pt-0.5 text-[11px] font-medium text-[#0F5246]">
                      UI control: {PRINCIPLE_CONTROL_MAP[principle.id]}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
