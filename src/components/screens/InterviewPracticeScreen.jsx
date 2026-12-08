'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Edit3,
  FileCode2,
  FolderGit2,
  HelpCircle,
  Lightbulb,
  Mic,
  Save,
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
import { Textarea } from '@/components/ui/textarea';
import { useCareerData } from '@/hooks/useCareerData';
import { evaluateInterviewAnswer } from '@/lib/ccgEngine';
import { cn, formatShortDate } from '@/lib/utils';

export function InterviewPracticeScreen({
  initialData = null,
  initialQuestion = null,
}) {
  const {
    interview,
    activeProjects,
    _hasHydrated,
    setActiveQuestionIndex,
    updatePracticeAnswer,
  } = useCareerData(initialData);

  const questions = interview?.questions || [];
  const rawIndex =
    typeof interview?.activeQuestionIndex === 'number'
      ? interview.activeQuestionIndex
      : 1;
  const activeIndex =
    questions.length > 0
      ? Math.min(Math.max(0, rawIndex), questions.length - 1)
      : 0;
  const activeQuestion = questions[activeIndex] || null;

  const [isEditing, setIsEditing] = React.useState(false);
  const [draftAnswer, setDraftAnswer] = React.useState(
    activeQuestion?.practiceAnswer || ''
  );
  const [savedNotice, setSavedNotice] = React.useState(false);
  const lastAppliedQuestionRef = React.useRef(null);

  // Sync deep-link ?question=1..5 after store hydration so rehydrate() never overrides it
  React.useEffect(() => {
    if (
      _hasHydrated &&
      initialQuestion &&
      lastAppliedQuestionRef.current !== initialQuestion &&
      questions.length > 0 &&
      initialQuestion >= 1 &&
      initialQuestion <= questions.length
    ) {
      lastAppliedQuestionRef.current = initialQuestion;
      setActiveQuestionIndex(initialQuestion - 1);
    }
  }, [
    _hasHydrated,
    initialQuestion,
    questions.length,
    setActiveQuestionIndex,
  ]);

  const latestPracticeAnswerRef = React.useRef(
    activeQuestion?.practiceAnswer || ''
  );
  latestPracticeAnswerRef.current = activeQuestion?.practiceAnswer || '';

  // Reset edit mode and draft when switching to a different question
  React.useEffect(() => {
    setIsEditing(false);
    setSavedNotice(false);
    setDraftAnswer(latestPracticeAnswerRef.current);
  }, [activeQuestion?.id]);

  // Sync draft answer on hydration or demo reset when not actively editing
  React.useEffect(() => {
    if (!isEditing) {
      setDraftAnswer(activeQuestion?.practiceAnswer || '');
    }
  }, [activeQuestion?.practiceAnswer, isEditing]);

  const feedback = React.useMemo(() => {
    if (!activeQuestion) {
      return { checks: [], suggestion: '' };
    }
    return evaluateInterviewAnswer(activeQuestion, draftAnswer, activeProjects);
  }, [activeQuestion, draftAnswer, activeProjects]);

  const prioritizedExamples = React.useMemo(() => {
    const linkedIds = new Set(activeQuestion?.linkedProjectIds || []);
    return [...activeProjects].sort((a, b) => {
      const aLinked = linkedIds.has(a.id) ? 1 : 0;
      const bLinked = linkedIds.has(b.id) ? 1 : 0;
      return bLinked - aLinked;
    });
  }, [activeProjects, activeQuestion?.linkedProjectIds]);

  const handleSelectQuestion = (index) => {
    setActiveQuestionIndex(index);
  };

  const handleNextQuestion = () => {
    if (questions.length === 0) return;
    const nextIdx = (activeIndex + 1) % questions.length;
    setActiveQuestionIndex(nextIdx);
  };

  const handleAnswerChange = (e) => {
    const value = e.target.value;
    setDraftAnswer(value);
    setSavedNotice(false);
    if (activeQuestion) {
      updatePracticeAnswer(activeQuestion.id, value);
    }
  };

  const handleSaveAnswer = () => {
    if (!activeQuestion) return;
    updatePracticeAnswer(activeQuestion.id, draftAnswer);
    setIsEditing(false);
    setSavedNotice(true);
  };

  if (!activeQuestion) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-[#475569]">
          No interview practice questions found in workspace.
        </CardContent>
      </Card>
    );
  }

  const metCount = feedback.checks.filter((c) => c.met).length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F1E2E]">
            Interview practice
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Rehearse project-grounded answers using your confirmed coursework
            files — honest about gaps, zero invented claims.
          </p>
        </div>

        <Button
          onClick={handleNextQuestion}
          className="gap-2 self-start sm:self-auto"
        >
          <span>Next question</span>
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>

      {/* 1-5 Question Selector */}
      <div
        role="tablist"
        aria-label="Interview practice questions"
        className="flex flex-wrap items-center gap-2"
      >
        {questions.map((q, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={q.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleSelectQuestion(idx)}
              className={cn(
                'inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5246] focus-visible:ring-offset-2',
                isActive
                  ? 'border-[#0F1E2E] bg-[#0F1E2E] text-white'
                  : 'border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F1E2E]'
              )}
            >
              <span className="tabular-nums font-semibold">Q{idx + 1}</span>
              <span className="hidden sm:inline truncate max-w-[160px]">
                {q.topicTag}
              </span>
            </button>
          );
        })}
      </div>

      {/* Dark Navy Question Spotlight Banner */}
      <section
        aria-label="Active interview question"
        className="rounded-xl border border-[#0F1E2E] bg-[#0F1E2E] p-6 text-white shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tracking-wider text-[#34D399] uppercase tabular-nums">
              <Mic className="h-3.5 w-3.5" />
              QUESTION {activeIndex + 1} OF {questions.length}
            </span>
            <Badge
              variant="slate"
              className="border-white/20 bg-white/10 text-white"
            >
              {activeQuestion.topicTag}
            </Badge>
          </div>

          <span className="text-xs text-[#94A3B8] tabular-nums">
            Last updated {formatShortDate(activeQuestion.lastUpdatedAt)}
          </span>
        </div>

        <h2 className="mt-4 text-lg font-semibold leading-snug text-white sm:text-xl">
          {activeQuestion.questionText}
        </h2>
      </section>

      {/* Main 2-Column Workspace */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Practice Answer Editor */}
        <div className="space-y-6 lg:col-span-7">
          <Card>
            <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
              <div>
                <CardTitle>Your practice answer</CardTitle>
                <CardDescription>
                  Draft and refine a concise 60–90 second response backed by
                  real files from your portfolio.
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                {savedNotice && (
                  <Badge variant="mint" className="gap-1">
                    <CheckCircle2 className="h-3 w-3" />
                    Saved
                  </Badge>
                )}
                {isEditing ? (
                  <Button
                    size="sm"
                    onClick={handleSaveAnswer}
                    className="gap-1.5"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Save answer
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditing(true)}
                    className="gap-1.5"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit answer
                  </Button>
                )}
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {isEditing ? (
                <div className="space-y-2">
                  <label
                    htmlFor="practice-answer-textarea"
                    className="text-xs font-medium text-[#475569]"
                  >
                    Practice response (live feedback updates as you type)
                  </label>
                  <Textarea
                    id="practice-answer-textarea"
                    rows={7}
                    value={draftAnswer}
                    onChange={handleAnswerChange}
                    placeholder="Explain the scenario, cite a confirmed project file (e.g., schema.sql or api-routes.js), and state how you verified the outcome..."
                    className="min-h-[168px]"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
                    <span className="tabular-nums">
                      {draftAnswer.trim().length} characters
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="font-medium text-[#0F5246] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5246] rounded"
                    >
                      Done editing
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                  {draftAnswer.trim() ? (
                    <p className="whitespace-pre-line text-sm leading-relaxed text-[#0F1E2E]">
                      {draftAnswer}
                    </p>
                  ) : (
                    <p className="text-sm italic text-[#64748B]">
                      No practice answer recorded yet. Click &ldquo;Edit
                      answer&rdquo; to draft your response.
                    </p>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4">
                <p className="text-xs text-[#64748B]">
                  Tip: Speak honestly about unpracticed tools rather than
                  overstating readiness.
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      handleSelectQuestion(
                        (activeIndex - 1 + questions.length) % questions.length
                      )
                    }
                  >
                    Previous
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleNextQuestion}
                    className="gap-1.5"
                  >
                    Next question
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Live Answer Feedback & Linked Project Examples */}
        <div className="space-y-6 lg:col-span-5">
          {/* Answer Feedback Checklist */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle>Answer feedback</CardTitle>
                <Badge
                  variant={
                    metCount === feedback.checks.length ? 'mint' : 'amber'
                  }
                  className="tabular-nums"
                >
                  {metCount} of {feedback.checks.length} checks met
                </Badge>
              </div>
              <CardDescription>
                Explainable structure check only — never a hiring or interview
                pass probability.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <ul className="space-y-2.5">
                {feedback.checks.map((chk) => (
                  <li
                    key={chk.id}
                    className={cn(
                      'flex items-start gap-2.5 rounded-lg border p-3 text-xs',
                      chk.met
                        ? 'border-[#A7F3D0] bg-[#ECFDF5]/60'
                        : 'border-[#FDE68A] bg-[#FFFBEB]/70'
                    )}
                  >
                    {chk.met ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#065F46]" />
                    ) : (
                      <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
                    )}
                    <div className="space-y-0.5">
                      <p className="font-semibold text-[#0F1E2E]">
                        {chk.label}
                      </p>
                      <p
                        className={
                          chk.met ? 'text-[#065F46]' : 'text-[#B45309]'
                        }
                      >
                        {chk.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              {feedback.suggestion && (
                <div className="flex items-start gap-2.5 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs text-[#92400E]">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
                  <div>
                    <p className="font-semibold text-[#B45309]">
                      Coaching suggestion
                    </p>
                    <p className="mt-0.5 leading-relaxed">
                      {feedback.suggestion}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Examples You Can Draw On */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle>Examples you can draw on</CardTitle>
                <Badge variant="slate" className="tabular-nums">
                  {activeProjects.length} active
                </Badge>
              </div>
              <CardDescription>
                Synced directly from projects marked &ldquo;Use in
                applications&rdquo;.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {prioritizedExamples.length === 0 ? (
                <div className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-4 text-xs text-[#92400E] space-y-2">
                  <div className="flex items-center gap-2 font-semibold">
                    <AlertCircle className="h-4 w-4 text-[#B45309]" />
                    <span>No active project examples enabled</span>
                  </div>
                  <p>
                    Toggle &ldquo;Use in applications&rdquo; on at least one
                    confirmed project to surface verifiable examples here.
                  </p>
                  <Link
                    href="/projects"
                    className="inline-flex items-center gap-1 font-semibold text-[#0F5246] hover:underline"
                  >
                    Open Project evidence
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                prioritizedExamples.map((proj) => {
                  const isSuggestedForQ = (
                    activeQuestion.linkedProjectIds || []
                  ).includes(proj.id);
                  return (
                    <div
                      key={proj.id}
                      className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <FolderGit2 className="h-4 w-4 text-[#0F5246]" />
                          <p className="text-sm font-semibold text-[#0F1E2E]">
                            {proj.title}
                          </p>
                        </div>
                        {isSuggestedForQ && (
                          <Badge variant="mint">Recommended match</Badge>
                        )}
                      </div>

                      {proj.verifiableResult && (
                        <p className="text-xs leading-relaxed text-[#475569]">
                          {proj.verifiableResult}
                        </p>
                      )}

                      {proj.files && proj.files.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {proj.files.map((f) => (
                            <span
                              key={f.id}
                              className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] bg-white px-2 py-0.5 font-mono text-[11px] text-[#334155]"
                            >
                              <FileCode2 className="h-3 w-3 text-[#64748B]" />
                              {f.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}

              <div className="pt-1">
                <Link
                  href="/projects"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F5246] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5246] rounded"
                >
                  <span>Manage projects &amp; supporting files</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
