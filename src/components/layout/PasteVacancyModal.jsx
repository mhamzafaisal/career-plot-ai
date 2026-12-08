'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, CheckCircle2, ClipboardPaste, Info, Sparkles } from 'lucide-react';
import { parsePastedVacancy } from '@/services/careerService';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import { useCareerStore } from '@/store/useCareerStore';

const SAMPLE_FAISALABAD_POSTING = {
  title: 'Junior Full-Stack & SQL Intern',
  company: 'Lyallpur Cloud Works',
  location: 'Faisalabad',
  workMode: 'Hybrid',
  deadline: '2026-04-22',
  source: 'University Placement Board',
  rawDescription:
    'Lyallpur Cloud Works (Peoples Colony, Faisalabad) invites final-year BSc Computer Science students for a Hybrid Junior Full-Stack & SQL Intern cohort. Required: PostgreSQL relational schema design and SQL queries, JavaScript and React UI development, Node.js REST APIs with Git workflow, and automated unit testing (Jest or PyTest). Preferred: Python CSV ETL automation and Docker basics.',
};

const EMPTY_FORM = {
  title: '',
  company: '',
  location: 'Faisalabad',
  workMode: 'On-site',
  deadline: '2026-04-20',
  source: 'User Pasted',
  rawDescription: '',
};

export function PasteVacancyModal() {
  const router = useRouter();
  const isPasteVacancyOpen = useCareerStore((s) => s.isPasteVacancyOpen);
  const setPasteVacancyOpen = useCareerStore((s) => s.setPasteVacancyOpen);
  const projects = useCareerStore((s) => s.projects);
  const addPastedVacancy = useCareerStore((s) => s.addPastedVacancy);

  const [form, setForm] = React.useState(EMPTY_FORM);
  const [error, setError] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const [createdVacancy, setCreatedVacancy] = React.useState(null);

  const handleOpenChange = (open) => {
    setPasteVacancyOpen(open);
    if (!open) {
      setError('');
      setCreatedVacancy(null);
    }
  };

  const handleLoadSample = () => {
    setForm(SAMPLE_FAISALABAD_POSTING);
    setError('');
    setCreatedVacancy(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.company.trim() || !form.rawDescription.trim()) {
      setError(
        'Please provide a role title, company name, and pasted vacancy description.'
      );
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const { vacancy } = await parsePastedVacancy(form, projects);
      const savedVacancy = addPastedVacancy(vacancy);
      setCreatedVacancy(savedVacancy);
      setForm(EMPTY_FORM);
    } catch {
      setError('Unable to parse vacancy details. Please review your input.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewMatch = () => {
    if (!createdVacancy) return;
    const targetId = createdVacancy.id;
    setPasteVacancyOpen(false);
    setCreatedVacancy(null);
    router.push(`/matches?vacancyId=${encodeURIComponent(targetId)}`);
  };

  return (
    <Dialog open={isPasteVacancyOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Badge variant="mint">
              <ClipboardPaste className="h-3.5 w-3.5" />
              Lawful vacancy intake
            </Badge>
          </div>
          <DialogTitle>Paste a vacancy description</DialogTitle>
          <DialogDescription>
            Extract role requirements into your Career Context Graph to check
            confirmed project evidence and prepare an unapproved draft.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-start gap-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs text-[#475569]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0F5246]" />
          <p>
            No restricted-site scraping: only paste job text directly or use a
            permitted{' '}
            <span className="font-medium text-[#0F1E2E]">
              University Placement Board
            </span>{' '}
            or{' '}
            <span className="font-medium text-[#0F1E2E]">
              Company Careers Page
            </span>{' '}
            listing.
          </p>
        </div>

        {createdVacancy ? (
          <div className="space-y-4 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#065F46]" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#0F1E2E]">
                  Added {createdVacancy.title} at {createdVacancy.company}
                </p>
                <p className="text-xs text-[#065F46] tabular-nums">
                  Extracted{' '}
                  {createdVacancy.requirements?.required?.length || 0} required
                  and {createdVacancy.requirements?.preferred?.length || 0}{' '}
                  preferred requirements. Initial draft &amp; tracker card are
                  ready.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCreatedVacancy(null)}
              >
                Paste another
              </Button>
              <Button size="sm" onClick={handleViewMatch}>
                <span>View in Job matches</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#64748B]">
                Vacancy details
              </span>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleLoadSample}
                className="gap-1.5 text-xs"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#0F5246]" />
                Load sample Faisalabad posting
              </Button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="pv-title"
                  className="text-xs font-medium text-[#0F1E2E]"
                >
                  Role title
                </label>
                <Input
                  id="pv-title"
                  placeholder="e.g. Software Developer Intern"
                  value={form.title}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="pv-company"
                  className="text-xs font-medium text-[#0F1E2E]"
                >
                  Company
                </label>
                <Input
                  id="pv-company"
                  placeholder="e.g. Loomline Software"
                  value={form.company}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, company: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <label
                  htmlFor="pv-location"
                  className="text-xs font-medium text-[#0F1E2E]"
                >
                  Location
                </label>
                <Input
                  id="pv-location"
                  value={form.location}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, location: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="pv-workmode"
                  className="text-xs font-medium text-[#0F1E2E]"
                >
                  Work mode
                </label>
                <Select
                  value={form.workMode}
                  onValueChange={(val) =>
                    setForm((prev) => ({ ...prev, workMode: val }))
                  }
                >
                  <SelectTrigger id="pv-workmode" aria-label="Work mode">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="On-site">On-site</SelectItem>
                    <SelectItem value="Hybrid">Hybrid</SelectItem>
                    <SelectItem value="Remote">Remote</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="pv-deadline"
                  className="text-xs font-medium text-[#0F1E2E]"
                >
                  Deadline
                </label>
                <Input
                  id="pv-deadline"
                  type="date"
                  className="tabular-nums"
                  value={form.deadline}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, deadline: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="pv-source"
                className="text-xs font-medium text-[#0F1E2E]"
              >
                Permitted source
              </label>
              <Select
                value={form.source}
                onValueChange={(val) =>
                  setForm((prev) => ({ ...prev, source: val }))
                }
              >
                <SelectTrigger id="pv-source" aria-label="Permitted source">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="User Pasted">User Pasted</SelectItem>
                  <SelectItem value="University Placement Board">
                    University Placement Board
                  </SelectItem>
                  <SelectItem value="Company Careers Page">
                    Company Careers Page
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="pv-description"
                className="text-xs font-medium text-[#0F1E2E]"
              >
                Pasted vacancy description
              </label>
              <Textarea
                id="pv-description"
                rows={4}
                placeholder="Paste the required and preferred skills from the job posting..."
                value={form.rawDescription}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    rawDescription: e.target.value,
                  }))
                }
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B]"
              >
                {error}
              </p>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Extracting requirements...' : 'Extract & add vacancy'}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
