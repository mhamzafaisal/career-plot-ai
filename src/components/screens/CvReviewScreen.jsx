'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Compass,
  FileText,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Upload,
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useCareerData } from '@/hooks/useCareerData';
import { formatShortDate } from '@/lib/utils';
import { parseUploadedCv } from '@/services/careerService';

function parseCommaList(text) {
  return String(text || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function CvReviewScreen({ initialData }) {
  const {
    profile,
    activeProjects,
    updateProfile,
    replaceCvFile,
    confirmProfileDetails,
  } = useCareerData(initialData);

  const [rolesText, setRolesText] = React.useState(
    (profile?.targetRoles || []).join(', ')
  );
  const [skillsText, setSkillsText] = React.useState(
    (profile?.skills || []).join(', ')
  );

  // Sync comma-separated text when store resets or replaces profile externally
  React.useEffect(() => {
    const storeRoles = (profile?.targetRoles || []).join(', ');
    if (parseCommaList(rolesText).join('|') !== (profile?.targetRoles || []).join('|')) {
      setRolesText(storeRoles);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.targetRoles]);

  React.useEffect(() => {
    const storeSkills = (profile?.skills || []).join(', ');
    if (parseCommaList(skillsText).join('|') !== (profile?.skills || []).join('|')) {
      setSkillsText(storeSkills);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.skills]);

  // Replace CV Dialog state
  const [replaceOpen, setReplaceOpen] = React.useState(false);
  const [selectedFileMeta, setSelectedFileMeta] = React.useState({
    fileName: 'Aisha-Khan-Spring2026-CV.pdf',
    sizeLabel: '228 KB',
  });
  const [replacing, setReplacing] = React.useState(false);

  // Human-in-the-loop Confirm Profile Dialog state
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [confirmChecked, setConfirmChecked] = React.useState(false);

  const isConfirmed = Boolean(profile?.confirmed);

  const handleFileInputChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFileMeta({
      fileName: file.name,
      size: file.size,
      sizeLabel: `${Math.max(12, Math.round(file.size / 1024))} KB`,
    });
  };

  const handleConfirmReplace = async (e) => {
    e.preventDefault();
    if (!selectedFileMeta.fileName?.trim()) return;
    setReplacing(true);
    try {
      const parsed = await parseUploadedCv(selectedFileMeta);
      replaceCvFile(parsed);
      setReplaceOpen(false);
    } finally {
      setReplacing(false);
    }
  };

  const handleConfirmSubmit = () => {
    if (!confirmChecked) return;
    confirmProfileDetails();
    setConfirmChecked(false);
    setConfirmOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0F5246]">
            Stage 2 · Diagnose
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0F1E2E] sm:text-3xl">
            Review your CV
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Verify extracted academic and contact details before they count as confirmed evidence across Job Matches and Drafts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isConfirmed ? (
            <Badge variant="mint" className="gap-1.5 px-3 py-1.5 text-xs">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span className="tabular-nums">
                Confirmed {profile.confirmedAt ? formatShortDate(profile.confirmedAt) : ''}
              </span>
            </Badge>
          ) : (
            <Badge variant="amber" className="gap-1.5 px-3 py-1.5 text-xs">
              <AlertCircle className="h-3.5 w-3.5" />
              <span>Awaiting human confirmation</span>
            </Badge>
          )}
          <Button
            onClick={() => {
              setConfirmChecked(false);
              setConfirmOpen(true);
            }}
          >
            <ShieldCheck className="h-4 w-4" />
            <span>{isConfirmed ? 'Re-confirm profile details' : 'Confirm profile details'}</span>
          </Button>
        </div>
      </div>

      {/* Main 2-column layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left column (8 cols) */}
        <div className="space-y-6 lg:col-span-8">
          {/* Uploaded PDF Chip */}
          <Card>
            <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F5246]">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-semibold text-[#0F1E2E]">
                      {profile?.cvFile?.fileName || 'Aisha-Khan-CV.pdf'}
                    </p>
                    <Badge variant={isConfirmed ? 'mint' : 'slate'}>
                      {isConfirmed ? 'Confirmed' : 'Extracted'}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-[#64748B] tabular-nums">
                    {profile?.cvFile?.sizeLabel || '214 KB'} · Uploaded{' '}
                    {formatShortDate(profile?.cvFile?.uploadedAt)} · Parsed locally (Data Minimization active)
                  </p>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setReplaceOpen(true)}
                className="shrink-0 gap-1.5"
              >
                <Upload className="h-3.5 w-3.5 text-[#475569]" />
                <span>Replace file</span>
              </Button>
            </CardContent>
          </Card>

          {/* Editable 2-column Extracted Profile Grid */}
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>Extracted profile</CardTitle>
                  <CardDescription>
                    Edit any field directly if the parser missed formatting. No unverified claims or grades are ever auto-filled.
                  </CardDescription>
                </div>
                <Badge variant={isConfirmed ? 'mint' : 'amber'}>
                  {isConfirmed ? 'Human confirmed' : 'Draft extraction'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="cv-fullName" className="text-xs font-medium text-[#0F1E2E]">
                    Full name
                  </label>
                  <Input
                    id="cv-fullName"
                    value={profile?.fullName || ''}
                    onChange={(e) => updateProfile({ fullName: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cv-headline" className="text-xs font-medium text-[#0F1E2E]">
                    Academic headline
                  </label>
                  <Input
                    id="cv-headline"
                    value={profile?.headline || ''}
                    onChange={(e) => updateProfile({ headline: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cv-degree" className="text-xs font-medium text-[#0F1E2E]">
                    Degree program
                  </label>
                  <Input
                    id="cv-degree"
                    value={profile?.degree || ''}
                    onChange={(e) => updateProfile({ degree: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cv-institution" className="text-xs font-medium text-[#0F1E2E]">
                    Institution
                  </label>
                  <Input
                    id="cv-institution"
                    value={profile?.institution || ''}
                    onChange={(e) => updateProfile({ institution: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cv-session" className="text-xs font-medium text-[#0F1E2E]">
                    Session / cohort
                  </label>
                  <Input
                    id="cv-session"
                    className="tabular-nums"
                    value={profile?.session || ''}
                    onChange={(e) => updateProfile({ session: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cv-location" className="text-xs font-medium text-[#0F1E2E]">
                    Location
                  </label>
                  <Input
                    id="cv-location"
                    value={profile?.location || ''}
                    onChange={(e) => updateProfile({ location: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cv-email" className="text-xs font-medium text-[#0F1E2E]">
                    Email
                  </label>
                  <Input
                    id="cv-email"
                    type="email"
                    value={profile?.email || ''}
                    onChange={(e) => updateProfile({ email: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cv-phone" className="text-xs font-medium text-[#0F1E2E]">
                    Phone
                  </label>
                  <Input
                    id="cv-phone"
                    className="tabular-nums"
                    value={profile?.phone || ''}
                    onChange={(e) => updateProfile({ phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="cv-targetRoles" className="text-xs font-medium text-[#0F1E2E]">
                    Target roles (comma-separated)
                  </label>
                  <Input
                    id="cv-targetRoles"
                    value={rolesText}
                    onChange={(e) => {
                      const val = e.target.value;
                      setRolesText(val);
                      updateProfile({ targetRoles: parseCommaList(val) });
                    }}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cv-skills" className="text-xs font-medium text-[#0F1E2E]">
                    Extracted skills (comma-separated)
                  </label>
                  <Input
                    id="cv-skills"
                    value={skillsText}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSkillsText(val);
                      updateProfile({ skills: parseCommaList(val) });
                    }}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-[#0F1E2E]">
                    Human-in-the-Loop Verification Gate
                  </p>
                  <p className="text-xs text-[#475569]">
                    Confirming marks your degree and profile accurate so Job Matches can cite your education requirement cleanly.
                  </p>
                </div>
                <Button
                  className="shrink-0"
                  onClick={() => {
                    setConfirmChecked(false);
                    setConfirmOpen(true);
                  }}
                >
                  {isConfirmed ? 'Confirm updates' : 'Confirm profile details'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right column: CV Diagnostic Cards (4 cols) */}
        <div className="space-y-4 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-[0.06em] text-[#64748B]">
              CV diagnostic
            </h2>
            <span className="text-xs text-[#64748B] tabular-nums">
              {activeProjects.length} active projects
            </span>
          </div>

          {/* Card 1: PROJECT DESCRIPTION */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">
                  PROJECT DESCRIPTION
                </span>
                <Badge variant={isConfirmed ? 'mint' : 'amber'}>
                  {isConfirmed ? 'Confirmed' : 'Review'}
                </Badge>
              </div>
              <CardTitle className="text-sm">
                Ground coursework bullets in concrete project files
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs leading-relaxed text-[#475569]">
              <p>
                Your uploaded CV summarizes semester work briefly. Link confirmed artifacts like{' '}
                <span className="font-mono font-medium text-[#0F1E2E]">schema.sql</span> and{' '}
                <span className="font-mono font-medium text-[#0F1E2E]">api-routes.js</span> on Project Evidence so drafts only cite verifiable outputs.
              </p>
              <Link
                href="/projects"
                className="inline-flex items-center gap-1 font-semibold text-[#0F5246] hover:underline"
              >
                <span>Inspect project evidence</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </CardContent>
          </Card>

          {/* Card 2: EDUCATION */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">
                  <GraduationCap className="h-3.5 w-3.5" />
                  EDUCATION
                </span>
                <Badge variant={isConfirmed ? 'mint' : 'slate'}>
                  {isConfirmed ? 'Verified' : 'Extracted'}
                </Badge>
              </div>
              <CardTitle className="text-sm">
                {profile?.degree || 'BSc (Hons) Computer Science'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs leading-relaxed text-[#475569]">
              <p className="font-medium text-[#0F1E2E]">
                {profile?.institution || 'GCUF, Faisalabad'} · Session{' '}
                <span className="tabular-nums">{profile?.session || '2026–2027'}</span>
              </p>
              <p>
                {isConfirmed
                  ? 'Verified by you. Final-year CS enrollment requirements in Job Matches now display your confirmed degree citation.'
                  : 'Extracted from PDF text. Click "Confirm profile details" to verify enrollment before matching degree requirements.'}
              </p>
            </CardContent>
          </Card>

          {/* Card 3: TARGETING TIP */}
          <Card className="border-[#E2E8F0] bg-[#F8FAFC]">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0F5246]">
                  <Compass className="h-3.5 w-3.5" />
                  TARGETING TIP
                </span>
                <Badge variant="slate">Faisalabad · CS</Badge>
              </div>
              <CardTitle className="text-sm">
                Lead with PostgreSQL &amp; REST API coursework for local cohorts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs leading-relaxed text-[#475569]">
              <p>
                Spring/Summer 2026 postings in Faisalabad (Loomline Software, Chenab Tech Systems) repeatedly ask for relational SQL design and React/Node.js endpoints.
              </p>
              <p className="text-[#64748B]">
                Note: Keep missing skills like Jest or PyTest marked as learning goals—never claim unverified tools on your CV.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Replace File Dialog */}
      <Dialog open={replaceOpen} onOpenChange={setReplaceOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Replace uploaded CV file</DialogTitle>
            <DialogDescription>
              Replacing your PDF re-runs local extraction and resets your confirmation status to pending review so you stay in control.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleConfirmReplace} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="cv-file-upload" className="text-xs font-medium text-[#0F1E2E]">
                Choose a local file (simulated parser)
              </label>
              <Input
                id="cv-file-upload"
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                onChange={handleFileInputChange}
                className="cursor-pointer file:mr-3 file:rounded-md file:border-0 file:bg-[#F1F5F9] file:px-2.5 file:py-1 file:text-xs file:font-medium file:text-[#0F1E2E]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="cv-file-name-input" className="text-xs font-medium text-[#0F1E2E]">
                File name to record
              </label>
              <Input
                id="cv-file-name-input"
                value={selectedFileMeta.fileName}
                onChange={(e) =>
                  setSelectedFileMeta((prev) => ({
                    ...prev,
                    fileName: e.target.value,
                  }))
                }
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs text-[#475569]">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#0F5246]" />
                <span>Resets confirmation gate to Review</span>
              </span>
              <span className="tabular-nums font-medium">{selectedFileMeta.sizeLabel}</span>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setReplaceOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={replacing || !selectedFileMeta.fileName?.trim()}>
                {replacing ? 'Extracting locally...' : 'Replace & re-extract CV'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Human-in-the-Loop Confirmation Dialog */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm extracted CV details</DialogTitle>
            <DialogDescription>
              Human approval is required before CareerPilot treats your extracted degree and contact profile as verified evidence.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-xs text-[#475569]">
            <p className="font-semibold text-[#0F1E2E]">
              {profile?.fullName} · {profile?.degree}
            </p>
            <p>
              {profile?.institution} ({profile?.session}) · {profile?.location}
            </p>
            <p>
              CV source: <span className="font-medium text-[#0F1E2E]">{profile?.cvFile?.fileName}</span>
            </p>
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#E2E8F0] p-3 text-xs leading-relaxed text-[#0F1E2E]">
            <Checkbox
              id="confirm-profile-checkbox"
              checked={confirmChecked}
              onCheckedChange={(checked) => setConfirmChecked(Boolean(checked))}
              className="mt-0.5"
            />
            <span>
              I confirm that my degree program, institution, session dates, and listed skills are accurate and contain no fabricated credentials.
            </span>
          </label>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={!confirmChecked}
              onClick={handleConfirmSubmit}
            >
              Confirm profile details
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
