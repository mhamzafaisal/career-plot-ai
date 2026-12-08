'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Briefcase,
  Compass,
  CreditCard,
  FileCheck2,
  FileText,
  FolderGit2,
  Kanban,
  LayoutDashboard,
  MessageSquareText,
  Mic,
  ShieldCheck,
  X,
} from 'lucide-react';
import { BrandMark } from '@/components/layout/BrandMark';
import { ClerkUserBadge } from '@/components/layout/ClerkUserBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuthSession } from '@/hooks/useAuthSession';
import { cn } from '@/lib/utils';
import { useCareerStore } from '@/store/useCareerStore';

const WORKSPACE_NAV = [
  { href: '/', label: 'Overview', icon: LayoutDashboard },
  { href: '/cv-review', label: 'Review your CV', icon: FileCheck2 },
  { href: '/projects', label: 'Project evidence', icon: FolderGit2 },
  { href: '/matches', label: 'Job matches', icon: Briefcase },
  { href: '/drafts', label: 'Application drafts', icon: FileText },
  { href: '/tracker', label: 'Tracker', icon: Kanban },
];

const TOOLS_NAV = [
  { href: '/interview', label: 'Interview practice', icon: Mic },
  { href: '/roadmap', label: 'Skill roadmap', icon: Compass },
  { href: '/messages', label: 'Recruiter messages', icon: MessageSquareText },
  { href: '/pricing', label: 'Plans and pricing', icon: CreditCard },
];

function isRouteActive(pathname, href) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavGroup({ title, items, pathname, onNavigate }) {
  return (
    <div className="space-y-1">
      <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">
        {title}
      </p>
      <nav aria-label={title} className="space-y-0.5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = isRouteActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5246] focus-visible:ring-offset-2',
                active
                  ? 'bg-[#ECFDF5] text-[#0F5246] font-semibold'
                  : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F1E2E]'
              )}
            >
              <Icon
                className={cn(
                  'h-4 w-4 shrink-0',
                  active ? 'text-[#0F5246]' : 'text-[#64748B]'
                )}
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export function Sidebar({
  clerkEnabled = false,
  mobileOpen = false,
  onCloseMobile = () => {},
}) {
  const pathname = usePathname() || '/';
  const { user } = useAuthSession(clerkEnabled);
  const setGovernanceOpen = useCareerStore((s) => s.setGovernanceOpen);

  const handleOpenGovernance = () => {
    onCloseMobile();
    setGovernanceOpen(true);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between border-b border-[#E2E8F0] px-4">
        <Link
          href="/"
          onClick={onCloseMobile}
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5246] focus-visible:ring-offset-2"
        >
          <BrandMark />
          <div className="min-w-0">
            <p className="text-sm font-bold leading-tight text-[#0F1E2E]">
              CareerPilot <span className="text-[#0F5246]">AI</span>
            </p>
            <p className="text-[11px] text-[#64748B] leading-tight">
              Your Personal AI Career Agent
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F1E2E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5246] lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation groups */}
      <div className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        <NavGroup
          title="WORKSPACE"
          items={WORKSPACE_NAV}
          pathname={pathname}
          onNavigate={onCloseMobile}
        />
        <NavGroup
          title="CAREER TOOLS"
          items={TOOLS_NAV}
          pathname={pathname}
          onNavigate={onCloseMobile}
        />
      </div>

      {/* Bottom user profile pill & governance trigger */}
      <div className="border-t border-[#E2E8F0] p-3 space-y-2.5 bg-[#F8FAFC]/60">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-3">
          {clerkEnabled ? (
            <ClerkUserBadge />
          ) : (
            <div className="flex items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F5246] text-xs font-semibold text-white"
              >
                {user.initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1.5">
                  <p className="truncate text-sm font-semibold text-[#0F1E2E]">
                    {user.name}
                  </p>
                </div>
                <p className="truncate text-xs text-[#64748B]">
                  {user.subtitle}
                </p>
                <div className="mt-1.5">
                  <Badge variant="slate" className="text-[10px] px-2 py-0">
                    Demo persona
                  </Badge>
                </div>
              </div>
            </div>
          )}
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleOpenGovernance}
          className="w-full justify-start gap-2 text-xs font-medium text-[#0F1E2E]"
        >
          <ShieldCheck className="h-4 w-4 text-[#0F5246]" />
          <span>Trust &amp; governance</span>
        </Button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed 260px sidebar */}
      <aside
        aria-label="Primary sidebar"
        className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-[260px] lg:flex-col lg:border-r lg:border-[#E2E8F0] lg:bg-white"
      >
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-[#0F1E2E]/45 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 flex w-[260px] max-w-[85vw] flex-col border-r border-[#E2E8F0] bg-white shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
