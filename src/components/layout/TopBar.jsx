'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { Calendar, Check, Menu, RotateCcw, ShieldCheck } from 'lucide-react';
import { PLANS_CATALOG } from '@/data/mockDataset';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useCareerStore } from '@/store/useCareerStore';

const ROUTE_TITLES = {
  '/': 'Overview',
  '/cv-review': 'Review your CV',
  '/projects': 'Project evidence',
  '/matches': 'Job matches',
  '/drafts': 'Application drafts',
  '/tracker': 'Application tracker',
  '/interview': 'Interview practice',
  '/roadmap': 'Skill roadmap',
  '/messages': 'Recruiter messages',
  '/pricing': 'Plans and pricing',
};

function resolvePageTitle(pathname) {
  if (!pathname || pathname === '/') return 'Overview';
  if (ROUTE_TITLES[pathname]) return ROUTE_TITLES[pathname];
  const match = Object.keys(ROUTE_TITLES).find(
    (key) => key !== '/' && pathname.startsWith(`${key}/`)
  );
  return match ? ROUTE_TITLES[match] : 'Overview';
}

export function TopBar({ onOpenMobileMenu = () => {} }) {
  const pathname = usePathname() || '/';
  const pageTitle = resolvePageTitle(pathname);

  const activePlanId = useCareerStore(
    (s) => s.governance?.activePlanId || 'free'
  );
  const setGovernanceOpen = useCareerStore((s) => s.setGovernanceOpen);
  const resetToDemo = useCareerStore((s) => s.resetToDemo);

  const [resetNoticeVisible, setResetNoticeVisible] = React.useState(false);
  const timerRef = React.useRef(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const activePlan =
    PLANS_CATALOG.find((plan) => plan.id === activePlanId) || PLANS_CATALOG[0];

  const handleResetDemo = () => {
    resetToDemo();
    setResetNoticeVisible(true);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => {
      setResetNoticeVisible(false);
    }, 2800);
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[#E2E8F0] bg-white px-4 sm:px-6 lg:px-8">
      {/* Left: mobile menu button & breadcrumb */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#0F1E2E] hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5246] focus-visible:ring-offset-2 lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>

        <nav
          aria-label="Breadcrumb"
          className="flex min-w-0 items-center gap-2 text-sm"
        >
          <span className="text-[#64748B]">Workspace</span>
          <span className="text-[#94A3B8]" aria-hidden="true">
            /
          </span>
          <span className="truncate font-semibold text-[#0F1E2E]">
            {pageTitle}
          </span>
        </nav>
      </div>

      {/* Right utility cluster */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        <div className="hidden xl:inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs font-medium text-[#475569] tabular-nums">
          <Calendar className="h-3.5 w-3.5 text-[#64748B]" />
          <span>Session 2026–2027 · Mar 2026</span>
        </div>

        <Badge
          variant="slate"
          className="hidden md:inline-flex tabular-nums py-1"
        >
          {activePlan.name} · {activePlan.pricePkr}
        </Badge>

        <button
          type="button"
          onClick={() => setGovernanceOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-1 text-xs font-medium text-[#065F46] transition-colors hover:bg-[#D1FAE5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5246] focus-visible:ring-offset-2"
        >
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#0F5246]" />
          <span className="hidden sm:inline">Human-in-the-loop active</span>
          <span className="sm:hidden">HITL active</span>
        </button>

        {resetNoticeVisible && (
          <span
            role="status"
            aria-live="polite"
            className="inline-flex items-center gap-1 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-1 text-xs font-medium text-[#065F46]"
          >
            <Check className="h-3 w-3" />
            <span>Demo restored</span>
          </span>
        )}

        <Button
          variant="outline"
          size="sm"
          onClick={handleResetDemo}
          className="gap-1.5 text-xs"
        >
          <RotateCcw className="h-3.5 w-3.5 text-[#64748B]" />
          <span className="hidden sm:inline">Reset demo</span>
          <span className="sm:hidden">Reset</span>
        </Button>
      </div>
    </header>
  );
}
