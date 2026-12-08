'use client';

import * as React from 'react';
import { GovernanceDrawer } from '@/components/layout/GovernanceDrawer';
import { PasteVacancyModal } from '@/components/layout/PasteVacancyModal';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';
import { useCareerStore } from '@/store/useCareerStore';

export function AppShell({ clerkEnabled = false, children }) {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    useCareerStore.persist?.rehydrate();
  }, []);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F1E2E]">
      <Sidebar
        clerkEnabled={clerkEnabled}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-h-screen flex-col lg:pl-[260px]">
        <TopBar onOpenMobileMenu={() => setMobileOpen(true)} />
        <main
          id="main-content"
          className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-8"
        >
          {children}
        </main>
      </div>

      <GovernanceDrawer />
      <PasteVacancyModal />
    </div>
  );
}
