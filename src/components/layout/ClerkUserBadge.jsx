'use client';

import * as React from 'react';
import { UserButton, useUser } from '@clerk/nextjs';
import { Badge } from '@/components/ui/badge';

export function ClerkUserBadge() {
  const { user, isLoaded } = useUser();

  const displayName =
    (isLoaded && (user?.fullName || user?.firstName)) || 'Aisha Khan';
  const subtitle =
    (isLoaded && user?.primaryEmailAddress?.emailAddress) ||
    'Authenticated session';

  return (
    <div className="flex items-center gap-3">
      <div className="shrink-0">
        <UserButton afterSignOutUrl="/" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <p className="truncate text-sm font-semibold text-[#0F1E2E]">
            {displayName}
          </p>
          <Badge variant="mint" className="px-1.5 py-0 text-[10px]">
            Clerk
          </Badge>
        </div>
        <p className="truncate text-xs text-[#64748B]">{subtitle}</p>
      </div>
    </div>
  );
}
