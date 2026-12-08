'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Calendar,
  CheckCircle2,
  ExternalLink,
  FileCode2,
  FileText,
  FolderGit2,
  Link2,
  Pencil,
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
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { useCareerData } from '@/hooks/useCareerData';
import { cn, formatShortDate } from '@/lib/utils';

const EMPTY_PROJECT_FORM = {
  type: 'ACADEMIC PROJECT',
  title: '',
  summary: '',
  personalContribution: '',
  tools: '',
  verifiableResult: '',
  initialFileName: '',
  initialFileUrl: '',
};

const EMPTY_FILE_FORM = {
  name: '',
  label: '',
  kind: 'code',
  url: '',
};

export function ProjectsScreen({ initialData }) {
  const {
    projects,
    activeProjects,
    addProject,
    updateProject,
    toggleProjectInApplications,
    addProjectFile,
  } = useCareerData(initialData);

  const [selectedProjectId, setSelectedProjectId] = React.useState(
    projects?.[0]?.id || 'proj-inventory-sql'
  );

  // Ensure selectedProjectId always points to an existing project
  React.useEffect(() => {
    if (!projects || projects.length === 0) return;
    const exists = projects.some((p) => p.id === selectedProjectId);
    if (!exists) {
      setSelectedProjectId(projects[0].id);
    }
  }, [projects, selectedProjectId]);

  const selectedProject =
    (projects || []).find((p) => p.id === selectedProjectId) || projects?.[0] || null;

  // Add project dialog state
  const [addOpen, setAddOpen] = React.useState(false);
  const [addForm, setAddForm] = React.useState(EMPTY_PROJECT_FORM);
  const [addError, setAddError] = React.useState('');

  // Edit project dialog state
  const [editProject, setEditProject] = React.useState(null);
  const [editForm, setEditForm] = React.useState(EMPTY_PROJECT_FORM);

  // Add supporting file dialog state
  const [fileOpen, setFileOpen] = React.useState(false);
  const [fileForm, setFileForm] = React.useState(EMPTY_FILE_FORM);
  const [fileError, setFileError] = React.useState('');

  const handleOpenEdit = (project) => {
    setEditProject(project);
    setEditForm({
      type: project.type || 'ACADEMIC PROJECT',
      title: project.title || '',
      summary: project.summary || '',
      personalContribution: project.personalContribution || '',
      tools: (project.tools || []).join(', '),
      verifiableResult: project.verifiableResult || '',
      status: project.status || 'Confirmed',
    });
  };

  const handleCreateProject = (e) => {
    e.preventDefault();
    if (!addForm.title.trim() || !addForm.personalContribution.trim()) {
      setAddError('Please enter a project title and your personal contribution.');
      return;
    }
    addProject({
      type: addForm.type,
      title: addForm.title.trim(),
      summary: addForm.summary.trim() || addForm.personalContribution.trim(),
      personalContribution: addForm.personalContribution.trim(),
      tools: addForm.tools,
      verifiableResult:
        addForm.verifiableResult.trim() || 'Verified locally during coursework review.',
      initialFileName: addForm.initialFileName.trim() || undefined,
      initialFileUrl: addForm.initialFileUrl.trim() || undefined,
      useInApplications: true,
    });
    setAddForm(EMPTY_PROJECT_FORM);
    setAddError('');
    setAddOpen(false);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editProject) return;
    updateProject(editProject.id, {
      type: editForm.type,
      title: editForm.title.trim() || editProject.title,
      summary: editForm.summary.trim(),
      personalContribution: editForm.personalContribution.trim(),
      tools: editForm.tools,
      verifiableResult: editForm.verifiableResult.trim(),
      status: editForm.status || 'Confirmed',
    });
    setEditProject(null);
  };

  const handleAddFile = (e) => {
    e.preventDefault();
    if (!selectedProject) return;
    if (!fileForm.name.trim()) {
      setFileError('Please provide a file name or link label (e.g., tests/api.test.js).');
      return;
    }
    addProjectFile(selectedProject.id, {
      name: fileForm.name.trim(),
      label: fileForm.label.trim() || 'Supporting artifact',
      kind: fileForm.url.trim() ? 'link' : fileForm.kind,
      url: fileForm.url.trim() || null,
    });
    setFileForm(EMPTY_FILE_FORM);
    setFileError('');
    setFileOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0F5246]">
            Stage 3 · Match evidence
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0F1E2E] sm:text-3xl">
            Project evidence
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Verified academic and capstone artifacts that back your Job Matches, Tailored Drafts, and Interview answers.{' '}
            <span className="font-medium text-[#0F1E2E] tabular-nums">
              {activeProjects.length} of {(projects || []).length} active in applications.
            </span>
          </p>
        </div>

        <Button
          onClick={() => {
            setAddError('');
            setAddOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          <span>Add project</span>
        </Button>
      </div>

      {/* 2-column layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left column: Project Cards (8 cols) */}
        <div className="space-y-4 lg:col-span-8">
          {(projects || []).map((project) => {
            const isSelected = selectedProject?.id === project.id;
            const isConfirmed = project.status === 'Confirmed';

            return (
              <Card
                key={project.id}
                onClick={() => setSelectedProjectId(project.id)}
                className={cn(
                  'cursor-pointer transition-all',
                  isSelected
                    ? 'border-[#0F5246] ring-1 ring-[#0F5246]/25'
                    : 'hover:border-[#CBD5E1]'
                )}
              >
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="default" className="text-[11px] tracking-[0.04em]">
                          {project.type}
                        </Badge>
                        <Badge variant={isConfirmed ? 'mint' : 'amber'}>
                          {project.status}
                        </Badge>
                        {project.useInApplications ? (
                          <Badge variant="mint" className="gap-1">
                            <CheckCircle2 className="h-3 w-3" />
                            Used in applications
                          </Badge>
                        ) : (
                          <Badge variant="slate">Excluded from applications</Badge>
                        )}
                      </div>
                      <CardTitle className="text-lg">{project.title}</CardTitle>
                    </div>

                    <div
                      className="flex items-center gap-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedProjectId(project.id);
                          handleOpenEdit(project);
                        }}
                        className="gap-1.5"
                      >
                        <Pencil className="h-3.5 w-3.5 text-[#475569]" />
                        <span>Edit project</span>
                      </Button>
                    </div>
                  </div>
                  {project.summary && (
                    <CardDescription className="text-sm text-[#475569]">
                      {project.summary}
                    </CardDescription>
                  )}
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                        Personal contribution
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#0F1E2E]">
                        {project.personalContribution}
                      </p>
                    </div>

                    <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                        Verifiable result
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#0F1E2E]">
                        {project.verifiableResult}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(project.tools || []).map((tool) => (
                        <Badge key={tool} variant="slate">
                          {tool}
                        </Badge>
                      ))}
                    </div>

                    <div className="flex items-center gap-3 text-xs text-[#64748B] tabular-nums shrink-0">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        Confirmed {formatShortDate(project.confirmedDate)}
                      </span>
                      <span>·</span>
                      <span>{(project.files || []).length} files</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Right column: Use in applications Switch & Supporting Files (4 cols) */}
        <div className="space-y-4 lg:col-span-4">
          {selectedProject && (
            <>
              {/* Use in applications Switch */}
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">
                      PORTFOLIO VISIBILITY
                    </span>
                    <Badge variant={selectedProject.useInApplications ? 'mint' : 'slate'}>
                      {selectedProject.useInApplications ? 'Active' : 'Paused'}
                    </Badge>
                  </div>
                  <CardTitle className="text-base">{selectedProject.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                    <div className="space-y-0.5">
                      <label
                        htmlFor="use-in-applications-switch"
                        className="text-sm font-semibold text-[#0F1E2E] cursor-pointer"
                      >
                        Use in applications
                      </label>
                      <p className="text-xs text-[#64748B]">
                        Include this project in requirement evidence checks
                      </p>
                    </div>
                    <Switch
                      id="use-in-applications-switch"
                      aria-label={`Use ${selectedProject.title} in applications`}
                      checked={Boolean(selectedProject.useInApplications)}
                      onCheckedChange={() => toggleProjectInApplications(selectedProject.id)}
                    />
                  </div>

                  <div className="rounded-lg border border-[#E2E8F0] bg-white p-3 text-xs leading-relaxed text-[#475569]">
                    <p className="font-semibold text-[#0F1E2E] inline-flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-[#0F5246]" />
                      <span>Cross-screen CCG propagation</span>
                    </p>
                    <p className="mt-1">
                      Toggling this switch immediately recalculates evidence coverage across{' '}
                      <Link href="/matches" className="font-medium text-[#0F5246] hover:underline">
                        Job matches
                      </Link>
                      , updates cited files on{' '}
                      <Link href="/drafts" className="font-medium text-[#0F5246] hover:underline">
                        Application drafts
                      </Link>
                      , refreshes{' '}
                      <Link href="/interview" className="font-medium text-[#0F5246] hover:underline">
                        Interview practice
                      </Link>{' '}
                      examples, and reprioritizes your{' '}
                      <Link href="/roadmap" className="font-medium text-[#0F5246] hover:underline">
                        Skill roadmap
                      </Link>
                      .
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Supporting files */}
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-base">Supporting files</CardTitle>
                    <FolderGit2 className="h-4 w-4 text-[#0F5246]" />
                  </div>
                  <CardDescription>
                    Confirmed artifacts for <span className="font-medium text-[#0F1E2E]">{selectedProject.title}</span>
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {(selectedProject.files || []).length === 0 ? (
                    <p className="rounded-lg border border-dashed border-[#CBD5E1] p-4 text-center text-xs text-[#64748B]">
                      No supporting files attached yet. Add a code file, SQL schema, or portfolio link.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {(selectedProject.files || []).map((file) => (
                        <div
                          key={file.id}
                          className="flex items-center justify-between gap-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            {file.kind === 'link' || file.url ? (
                              <Link2 className="h-4 w-4 shrink-0 text-[#0F5246]" />
                            ) : file.kind === 'doc' ? (
                              <FileText className="h-4 w-4 shrink-0 text-[#475569]" />
                            ) : (
                              <FileCode2 className="h-4 w-4 shrink-0 text-[#0F5246]" />
                            )}
                            <div className="min-w-0">
                              <p className="truncate font-mono text-xs font-semibold text-[#0F1E2E]">
                                {file.name}
                              </p>
                              <p className="truncate text-[11px] text-[#64748B]">
                                {file.label || 'Supporting file'}
                              </p>
                            </div>
                          </div>

                          {file.url && (
                            <a
                              href={file.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Open ${file.name}`}
                              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#E2E8F0] bg-white text-[#0F5246] hover:bg-[#ECFDF5]"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <Button
                    variant="outline"
                    className="w-full justify-center gap-1.5 border-dashed"
                    onClick={() => {
                      setFileError('');
                      setFileOpen(true);
                    }}
                  >
                    <span>Add a file or portfolio link +</span>
                  </Button>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>

      {/* Add Project Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add verified project evidence</DialogTitle>
            <DialogDescription>
              Record only genuine academic, capstone, or freelance work you can substantiate with files or code.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateProject} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="add-proj-type" className="text-xs font-medium text-[#0F1E2E]">
                  Project category
                </label>
                <Select
                  value={addForm.type}
                  onValueChange={(val) => setAddForm((prev) => ({ ...prev, type: val }))}
                >
                  <SelectTrigger id="add-proj-type" aria-label="Project category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ACADEMIC PROJECT">ACADEMIC PROJECT</SelectItem>
                    <SelectItem value="CAPSTONE">CAPSTONE</SelectItem>
                    <SelectItem value="FREELANCE">FREELANCE</SelectItem>
                    <SelectItem value="OPEN SOURCE">OPEN SOURCE</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="add-proj-title" className="text-xs font-medium text-[#0F1E2E]">
                  Project title
                </label>
                <Input
                  id="add-proj-title"
                  placeholder="e.g. Jest API Validation Test Suite"
                  value={addForm.title}
                  onChange={(e) => setAddForm((prev) => ({ ...prev, title: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="add-proj-summary" className="text-xs font-medium text-[#0F1E2E]">
                Short summary
              </label>
              <Input
                id="add-proj-summary"
                placeholder="One-line overview of what the project does"
                value={addForm.summary}
                onChange={(e) => setAddForm((prev) => ({ ...prev, summary: e.target.value }))}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="add-proj-contrib" className="text-xs font-medium text-[#0F1E2E]">
                Your personal contribution
              </label>
              <Textarea
                id="add-proj-contrib"
                rows={2}
                placeholder="Describe what you personally built, designed, or tested..."
                value={addForm.personalContribution}
                onChange={(e) =>
                  setAddForm((prev) => ({ ...prev, personalContribution: e.target.value }))
                }
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="add-proj-tools" className="text-xs font-medium text-[#0F1E2E]">
                  Tools &amp; skills (comma-separated)
                </label>
                <Input
                  id="add-proj-tools"
                  placeholder="e.g. Jest, JavaScript, Node.js"
                  value={addForm.tools}
                  onChange={(e) => setAddForm((prev) => ({ ...prev, tools: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="add-proj-file" className="text-xs font-medium text-[#0F1E2E]">
                  Supporting file name (optional)
                </label>
                <Input
                  id="add-proj-file"
                  placeholder="e.g. queue-api.test.js"
                  value={addForm.initialFileName}
                  onChange={(e) =>
                    setAddForm((prev) => ({ ...prev, initialFileName: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="add-proj-result" className="text-xs font-medium text-[#0F1E2E]">
                Verifiable result
              </label>
              <Input
                id="add-proj-result"
                placeholder="e.g. Passed 12 automated route validation assertions locally"
                value={addForm.verifiableResult}
                onChange={(e) =>
                  setAddForm((prev) => ({ ...prev, verifiableResult: e.target.value }))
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
              <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save confirmed project</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Project Dialog */}
      <Dialog open={Boolean(editProject)} onOpenChange={(open) => !open && setEditProject(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit project evidence</DialogTitle>
            <DialogDescription>
              Keep project details accurate and grounded in verifiable deliverables.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="edit-proj-title" className="text-xs font-medium text-[#0F1E2E]">
                  Project title
                </label>
                <Input
                  id="edit-proj-title"
                  value={editForm.title}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, title: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="edit-proj-status" className="text-xs font-medium text-[#0F1E2E]">
                  Verification status
                </label>
                <Select
                  value={editForm.status || 'Confirmed'}
                  onValueChange={(val) => setEditForm((prev) => ({ ...prev, status: val }))}
                >
                  <SelectTrigger id="edit-proj-status" aria-label="Verification status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Confirmed">Confirmed</SelectItem>
                    <SelectItem value="Needs review">Needs review</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="edit-proj-contrib" className="text-xs font-medium text-[#0F1E2E]">
                Personal contribution
              </label>
              <Textarea
                id="edit-proj-contrib"
                rows={2}
                value={editForm.personalContribution}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, personalContribution: e.target.value }))
                }
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="edit-proj-tools" className="text-xs font-medium text-[#0F1E2E]">
                Tools &amp; skills (comma-separated)
              </label>
              <Input
                id="edit-proj-tools"
                value={editForm.tools}
                onChange={(e) => setEditForm((prev) => ({ ...prev, tools: e.target.value }))}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="edit-proj-result" className="text-xs font-medium text-[#0F1E2E]">
                Verifiable result
              </label>
              <Input
                id="edit-proj-result"
                value={editForm.verifiableResult}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, verifiableResult: e.target.value }))
                }
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditProject(null)}>
                Cancel
              </Button>
              <Button type="submit">Update project</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Supporting File or Portfolio Link Dialog */}
      <Dialog open={fileOpen} onOpenChange={setFileOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add supporting file or portfolio link</DialogTitle>
            <DialogDescription>
              Attach a code artifact, documentation file, or repository URL to{' '}
              <span className="font-medium text-[#0F1E2E]">{selectedProject?.title}</span>.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddFile} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="sf-name" className="text-xs font-medium text-[#0F1E2E]">
                File name or artifact title
              </label>
              <Input
                id="sf-name"
                placeholder="e.g. indexes.sql or GitHub Repository"
                value={fileForm.name}
                onChange={(e) => setFileForm((prev) => ({ ...prev, name: e.target.value }))}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="sf-label" className="text-xs font-medium text-[#0F1E2E]">
                Short description
              </label>
              <Input
                id="sf-label"
                placeholder="e.g. Composite query indexes & EXPLAIN output"
                value={fileForm.label}
                onChange={(e) => setFileForm((prev) => ({ ...prev, label: e.target.value }))}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="sf-url" className="text-xs font-medium text-[#0F1E2E]">
                Portfolio or repository URL (optional)
              </label>
              <Input
                id="sf-url"
                type="url"
                placeholder="https://github.com/example/project"
                value={fileForm.url}
                onChange={(e) => setFileForm((prev) => ({ ...prev, url: e.target.value }))}
              />
            </div>

            {fileError && (
              <p
                role="alert"
                className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B]"
              >
                {fileError}
              </p>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFileOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Attach evidence</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
