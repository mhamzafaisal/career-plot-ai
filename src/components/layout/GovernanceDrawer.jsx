'use client';

import * as React from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { GOVERNANCE_PRINCIPLES } from '@/data/mockDataset';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { useCareerStore } from '@/store/useCareerStore';

const CONSENT_CONTROLS = [
  {
    key: 'cvParsing',
    label: 'Local CV extraction',
    description:
      'Extract degree, skills, and project cues locally into a draft profile pending your confirmation.',
  },
  {
    key: 'projectEvidenceIndexing',
    label: 'Project evidence indexing',
    description:
      'Cite confirmed project files and verifiable outcomes inside job requirement checklists and drafts.',
  },
  {
    key: 'recruiterMessageAnalysis',
    label: 'Recruiter message summaries',
    description:
      'Allow local summarization and draft reply preparation after per-message consent.',
  },
  {
    key: 'localPersistenceOnly',
    label: 'Browser-local workspace storage',
    description:
      'Keep Career Context Graph state inside local browser storage with zero third-party ad sharing.',
  },
];

function formatAuditTimestamp(iso) {
  if (!iso) return 'Recent';
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return String(iso);
  }
}

export function GovernanceDrawer() {
  const isGovernanceOpen = useCareerStore((s) => s.isGovernanceOpen);
  const setGovernanceOpen = useCareerStore((s) => s.setGovernanceOpen);
  const governance = useCareerStore((s) => s.governance);
  const toggleConsent = useCareerStore((s) => s.toggleConsent);

  const consents = governance?.consents || {};
  const auditLog = governance?.auditLog || [];

  return (
    <Dialog open={isGovernanceOpen} onOpenChange={setGovernanceOpen}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Badge variant="mint">
              <ShieldCheck className="h-3.5 w-3.5" />
              Human-in-the-loop governance
            </Badge>
          </div>
          <DialogTitle>Trust, Consent &amp; Audit Controls</DialogTitle>
          <DialogDescription>
            CareerPilot AI operates as an explainable drafting assistant under
            strict ethical guardrails. You retain approval authority over every
            claim, export, and submission.
          </DialogDescription>
        </DialogHeader>

        {/* Trust Boundary Summary */}
        <div className="rounded-xl border border-[#E2E8F0] bg-[#0F1E2E] p-4 text-white">
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#34D399]" />
            <div className="space-y-1.5 text-xs leading-relaxed text-[#E2E8F0]">
              <p className="font-semibold text-white">
                Active Trust Boundaries
              </p>
              <ul className="list-disc pl-4 space-y-1">
                <li>
                  No fabricated credentials, grades, titles, or unverified
                  metrics.
                </li>
                <li>
                  Zero employment guarantees or hiring probability predictions —
                  only requirement evidence coverage.
                </li>
                <li>
                  Mandatory confirmation gates before confirming CV details,
                  approving revisions, exporting documents, marking an
                  application as Applied, or analyzing/replying to recruiter
                  messages.
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Interactive Consent Toggles */}
        <section aria-labelledby="consent-controls-heading" className="space-y-2.5">
          <h4
            id="consent-controls-heading"
            className="text-xs font-semibold uppercase tracking-[0.08em] text-[#64748B]"
          >
            Consent &amp; Privacy Controls
          </h4>
          <div className="divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] bg-white">
            {CONSENT_CONTROLS.map((ctrl) => {
              const checked = Boolean(consents[ctrl.key]);
              return (
                <div
                  key={ctrl.key}
                  className="flex items-center justify-between gap-4 p-3.5"
                >
                  <div className="space-y-0.5">
                    <label
                      htmlFor={`consent-${ctrl.key}`}
                      className="text-sm font-medium text-[#0F1E2E] cursor-pointer"
                    >
                      {ctrl.label}
                    </label>
                    <p className="text-xs text-[#64748B]">{ctrl.description}</p>
                  </div>
                  <Switch
                    id={`consent-${ctrl.key}`}
                    checked={checked}
                    onCheckedChange={() => toggleConsent(ctrl.key)}
                    aria-label={ctrl.label}
                  />
                </div>
              );
            })}
          </div>
        </section>

        {/* 8 Governance Principles */}
        <section aria-labelledby="principles-heading" className="space-y-2.5">
          <h4
            id="principles-heading"
            className="text-xs font-semibold uppercase tracking-[0.08em] text-[#64748B]"
          >
            8 Governance Principles
          </h4>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {GOVERNANCE_PRINCIPLES.map((principle, idx) => (
              <div
                key={principle.id}
                className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3"
              >
                <p className="text-xs font-semibold text-[#0F1E2E]">
                  <span className="mr-1.5 text-[#0F5246] tabular-nums">
                    {idx + 1}.
                  </span>
                  {principle.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                  {principle.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Live Audit Log */}
        <section aria-labelledby="audit-log-heading" className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h4
              id="audit-log-heading"
              className="text-xs font-semibold uppercase tracking-[0.08em] text-[#64748B]"
            >
              Human Approval &amp; Action Audit Log
            </h4>
            <Badge variant="slate" className="tabular-nums">
              {auditLog.length} events
            </Badge>
          </div>
          <div className="max-h-48 space-y-2 overflow-y-auto rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
            {auditLog.length === 0 ? (
              <p className="text-xs text-[#64748B]">
                No governance events logged yet.
              </p>
            ) : (
              auditLog.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-lg border border-[#E2E8F0] bg-white p-2.5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="slate" className="font-mono text-[10px]">
                        {entry.actionType}
                      </Badge>
                      <span className="font-medium text-[#0F1E2E]">
                        {entry.targetLabel}
                      </span>
                    </div>
                    <span className="text-[11px] text-[#64748B] tabular-nums">
                      {formatAuditTimestamp(entry.timestamp)}
                    </span>
                  </div>
                  {entry.details && (
                    <p className="mt-1 text-[#475569]">{entry.details}</p>
                  )}
                </div>
              ))
            )}
          </div>
        </section>
      </DialogContent>
    </Dialog>
  );
}
