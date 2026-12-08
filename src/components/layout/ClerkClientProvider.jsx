'use client';

import * as React from 'react';
import { ClerkProvider } from '@clerk/nextjs';

export function ClerkClientProvider({ clerkEnabled = false, children }) {
  if (!clerkEnabled) {
    return <>{children}</>;
  }

  return <ClerkProvider>{children}</ClerkProvider>;
}
