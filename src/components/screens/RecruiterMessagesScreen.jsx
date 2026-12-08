'use client';

import * as React from 'react';
import {
  AlertTriangle,
  CalendarClock,
  Check,
  CheckCircle2,
  Copy,
  Lock,
  Mail,
  MapPin,
  Plus,
  Send,
  ShieldAlert,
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
import { Textarea } from '@/components/ui/textarea';
import { useCareerData } from '@/hooks/useCareerData';
import { cn, formatShortDate } from '@/lib/utils';

const REPLY_STATUS_BADGE = {
  awaiting_consent: { label: 'Awaiting consent', variant: 'amber' },
  draft_ready: { label: 'Draft ready', variant: 'slate' },
  approved: { label: 'Approved', variant: 'mint' },
  sent_confirmed: { label: 'Sent externally', variant: 'mint' },
};

export function RecruiterMessagesScreen({ initialData = null }) {
  const {
    recruiterMessages,
    addRecruiterMessage,
    grantMessageConsent,
    updateMessageReply,
    approveMessageReply,
    markMessageReplySent,
  } = useCareerData(initialData);

  const messages = React.useMemo(
    () => recruiterMessages || [],
    [recruiterMessages]
  );

  const [selectedId, setSelectedId] = React.useState(messages[0]?.id || null);
  const [replyReviewChecked, setReplyReviewChecked] = React.useState(false);
  const [copiedId, setCopiedId] = React.useState(null);

  // Add message modal state
  const [isAddOpen, setIsAddOpen] = React.useState(false);
  const [senderName, setSenderName] = React.useState('');
  const [company, setCompany] = React.useState('');
  const [roleTitle, setRoleTitle] = React.useState('');
  const [rawMessage, setRawMessage] = React.useState('');
  const [formError, setFormError] = React.useState('');

  React.useEffect(() => {
    if (messages.length > 0 && !messages.some((m) => m.id === selectedId)) {
      setSelectedId(messages[0].id);
    }
  }, [messages, selectedId]);

  const selectedMessage =
    messages.find((m) => m.id === selectedId) || messages[0] || null;

  React.useEffect(() => {
    setReplyReviewChecked(false);
    setCopiedId(null);
  }, [selectedMessage?.id]);

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!rawMessage.trim()) {
      setFormError('Paste the recruiter message text before saving.');
      return;
    }
    addRecruiterMessage({
      senderName: senderName.trim() || 'Recruiter Contact',
      company: company.trim() || 'Partner Company',
      roleTitle: roleTitle.trim() || 'Software Intern',
      rawMessage: rawMessage.trim(),
    });
    setSenderName('');
    setCompany('');
    setRoleTitle('');
    setRawMessage('');
    setFormError('');
    setIsAddOpen(false);
    // Select newest message on next tick after store prepend
    setSelectedId(null);
  };

  const handleReplyTextChange = (e) => {
    if (!selectedMessage) return;
    setReplyReviewChecked(false);
    updateMessageReply(selectedMessage.id, e.target.value);
  };

  const handleApproveReply = () => {
    if (!selectedMessage || !replyReviewChecked) return;
    approveMessageReply(selectedMessage.id);
  };

  const handleCopyReply = async () => {
    if (!selectedMessage?.draftReply) return;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(selectedMessage.draftReply);
      }
      setCopiedId(selectedMessage.id);
    } catch {
      setCopiedId(selectedMessage.id);
    }
  };

  const statusMeta = selectedMessage
    ? REPLY_STATUS_BADGE[selectedMessage.replyStatus] ||
      REPLY_STATUS_BADGE.awaiting_consent
    : null;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F1E2E]">
            Recruiter messages
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Consent-gated message summaries and human-approved replies.
            CareerPilot AI never auto-sends messages on your behalf.
          </p>
        </div>

        <Button
          onClick={() => setIsAddOpen(true)}
          className="gap-2 self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Add message</span>
        </Button>
      </div>

      {/* Main Split Workspace */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Message List */}
        <Card className="lg:col-span-4 h-fit">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle>Inbox</CardTitle>
              <Badge variant="slate" className="tabular-nums">
                {messages.length}
              </Badge>
            </div>
            <CardDescription>
              Select a recruiter thread to inspect or draft a reply.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {messages.length === 0 ? (
              <p className="text-xs text-[#64748B]">
                No recruiter messages yet. Use &ldquo;+ Add message&rdquo; to
                paste one.
              </p>
            ) : (
              messages.map((msg) => {
                const isSelected = selectedMessage?.id === msg.id;
                const badge =
                  REPLY_STATUS_BADGE[msg.replyStatus] ||
                  REPLY_STATUS_BADGE.awaiting_consent;
                return (
                  <button
                    key={msg.id}
                    type="button"
                    onClick={() => setSelectedId(msg.id)}
                    className={cn(
                      'w-full rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5246] focus-visible:ring-offset-2',
                      isSelected
                        ? 'border-[#0F5246] bg-[#ECFDF5]/60'
                        : 'border-[#E2E8F0] bg-white hover:bg-[#F8FAFC]'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-[#0F1E2E] truncate">
                        {msg.senderName}
                      </p>
                      <Badge variant={badge.variant} className="shrink-0">
                        {badge.label}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs font-medium text-[#475569] truncate">
                      {msg.company} · {msg.roleTitle}
                    </p>
                    <p className="mt-1.5 text-[11px] text-[#64748B] tabular-nums">
                      Received {formatShortDate(msg.receivedAt)}
                    </p>
                  </button>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Right Column: Detail & Consent/Approval Gates */}
        <div className="space-y-6 lg:col-span-8">
          {selectedMessage ? (
            <Card>
              <CardHeader className="border-b border-[#E2E8F0] pb-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle className="text-lg">
                        {selectedMessage.senderName}
                      </CardTitle>
                      {statusMeta && (
                        <Badge variant={statusMeta.variant}>
                          {statusMeta.label}
                        </Badge>
                      )}
                    </div>
                    <CardDescription className="mt-1">
                      {selectedMessage.company} — {selectedMessage.roleTitle} ·{' '}
                      <span className="tabular-nums">
                        {formatShortDate(selectedMessage.receivedAt)}
                      </span>
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-6 pt-5">
                {/* Raw Recruiter Message */}
                <section aria-label="Original recruiter message" className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                    <Mail className="h-3.5 w-3.5" />
                    <span>Received message (unmodified)</span>
                  </div>
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm leading-relaxed text-[#0F1E2E]">
                    {selectedMessage.rawMessage}
                  </div>
                </section>

                {/* Informed Consent Gate */}
                {!selectedMessage.consentToAnalyze ? (
                  <section
                    aria-label="Informed consent required"
                    className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-5 space-y-4"
                  >
                    <div className="flex items-start gap-3">
                      <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" />
                      <div className="space-y-1.5">
                        <h3 className="text-sm font-semibold text-[#0F1E2E]">
                          Informed consent required before summarizing or
                          drafting
                        </h3>
                        <p className="text-xs leading-relaxed text-[#78350F]">
                          Consistent with CareerPilot&rsquo;s Informed Consent
                          and Data Minimization principles, recruiter text is
                          not parsed into action summaries or reply drafts
                          until you explicitly opt in for this message.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#FDE68A] pt-3">
                      <span className="text-xs font-medium text-[#92400E]">
                        Local analysis only — zero external auto-sending.
                      </span>
                      <Button
                        onClick={() => grantMessageConsent(selectedMessage.id)}
                        className="gap-2"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        <span>Analyze message &amp; draft reply</span>
                      </Button>
                    </div>
                  </section>
                ) : (
                  <>
                    {/* Structured Summary */}
                    <section aria-label="Structured message summary" className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                          Structured summary (consent granted)
                        </h3>
                        <Badge variant="mint" className="gap-1">
                          <ShieldCheck className="h-3 w-3" />
                          Consent active
                        </Badge>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="rounded-lg border border-[#E2E8F0] bg-white p-3.5">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                            Ask
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-[#0F1E2E]">
                            {selectedMessage.summary?.ask}
                          </p>
                        </div>

                        <div className="rounded-lg border border-[#E2E8F0] bg-white p-3.5">
                          <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                            <MapPin className="h-3 w-3" />
                            Work mode
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-[#0F1E2E]">
                            {selectedMessage.summary?.workMode}
                          </p>
                        </div>

                        <div className="rounded-lg border border-[#E2E8F0] bg-white p-3.5">
                          <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                            <CalendarClock className="h-3 w-3" />
                            Deadline
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-[#0F1E2E]">
                            {selectedMessage.summary?.deadline}
                          </p>
                        </div>

                        <div className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB]/70 p-3.5">
                          <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#B45309]">
                            <AlertTriangle className="h-3 w-3" />
                            Caution
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-[#78350F]">
                            {selectedMessage.summary?.caution}
                          </p>
                        </div>
                      </div>
                    </section>

                    {/* Editable Draft Reply & Human Approval Gate */}
                    <section aria-label="Reply draft and approval gate" className="space-y-3 border-t border-[#E2E8F0] pt-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label
                          htmlFor="recruiter-reply-editor"
                          className="text-sm font-semibold text-[#0F1E2E]"
                        >
                          Draft reply (editable)
                        </label>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleCopyReply}
                          className="gap-1.5 text-xs"
                        >
                          {copiedId === selectedMessage.id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#065F46]" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              Copy text
                            </>
                          )}
                        </Button>
                      </div>

                      <Textarea
                        id="recruiter-reply-editor"
                        rows={7}
                        value={selectedMessage.draftReply || ''}
                        onChange={handleReplyTextChange}
                        disabled={selectedMessage.replyStatus === 'sent_confirmed'}
                        className="min-h-[176px]"
                      />

                      {/* Explicit Human Approval Gate */}
                      <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3">
                        <div className="flex items-start gap-2.5 text-xs text-[#475569]">
                          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#0F5246]" />
                          <p>
                            <strong className="font-semibold text-[#0F1E2E]">
                              Human approval gate:
                            </strong>{' '}
                            CareerPilot AI never auto-sends recruiter replies.
                            Confirm wording and dates below before marking your
                            reply approved or sent externally.
                          </p>
                        </div>

                        {selectedMessage.replyStatus === 'draft_ready' && (
                          <div className="space-y-3 border-t border-[#E2E8F0] pt-3">
                            <div className="flex items-start gap-2.5">
                              <Checkbox
                                id={`confirm-reply-${selectedMessage.id}`}
                                checked={replyReviewChecked}
                                onCheckedChange={(val) =>
                                  setReplyReviewChecked(Boolean(val))
                                }
                                className="mt-0.5"
                              />
                              <label
                                htmlFor={`confirm-reply-${selectedMessage.id}`}
                                className="cursor-pointer text-xs font-medium text-[#0F1E2E]"
                              >
                                I have reviewed the reply text, dates, and
                                commitments
                              </label>
                            </div>

                            <div className="flex justify-end">
                              <Button
                                disabled={!replyReviewChecked}
                                onClick={handleApproveReply}
                                className="gap-2"
                              >
                                <CheckCircle2 className="h-4 w-4" />
                                <span>Approve reply</span>
                              </Button>
                            </div>
                          </div>
                        )}

                        {selectedMessage.replyStatus === 'approved' && (
                          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-3">
                            <div className="flex items-center gap-2 text-xs font-medium text-[#065F46]">
                              <CheckCircle2 className="h-4 w-4" />
                              <span>
                                Reply approved — ready to paste into your email
                                or messaging client.
                              </span>
                            </div>
                            <Button
                              onClick={() =>
                                markMessageReplySent(selectedMessage.id)
                              }
                              className="gap-2"
                            >
                              <Send className="h-4 w-4" />
                              <span>Mark reply as sent externally</span>
                            </Button>
                          </div>
                        )}

                        {selectedMessage.replyStatus === 'sent_confirmed' && (
                          <div className="flex items-center gap-2 border-t border-[#E2E8F0] pt-3 text-xs font-medium text-[#065F46]">
                            <CheckCircle2 className="h-4 w-4" />
                            <span>
                              External send confirmed by you. Logged in your
                              governance audit trail.
                            </span>
                          </div>
                        )}
                      </div>
                    </section>
                  </>
                )}
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>

      {/* Add Recruiter Message Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add recruiter message</DialogTitle>
            <DialogDescription>
              Paste an email or placement message. It will be saved unanalyzed
              until you grant explicit consent to summarize and draft a reply.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAddSubmit} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="msg-sender-name"
                  className="text-xs font-medium text-[#0F1E2E]"
                >
                  Sender name &amp; role
                </label>
                <Input
                  id="msg-sender-name"
                  placeholder="e.g., Ayesha Raza (HR Lead)"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="msg-company"
                  className="text-xs font-medium text-[#0F1E2E]"
                >
                  Company
                </label>
                <Input
                  id="msg-company"
                  placeholder="e.g., Faisalabad Tech Hub"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="msg-role-title"
                className="text-xs font-medium text-[#0F1E2E]"
              >
                Role title
              </label>
              <Input
                id="msg-role-title"
                placeholder="e.g., Software Developer Intern"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="msg-raw-text"
                className="text-xs font-medium text-[#0F1E2E]"
              >
                Message text <span className="text-[#991B1B]">*</span>
              </label>
              <Textarea
                id="msg-raw-text"
                rows={5}
                placeholder="Paste the full recruiter email or message here..."
                value={rawMessage}
                onChange={(e) => {
                  setRawMessage(e.target.value);
                  setFormError('');
                }}
              />
              {formError && (
                <p className="text-xs font-medium text-[#991B1B]">{formError}</p>
              )}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Save message (awaiting consent)</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
