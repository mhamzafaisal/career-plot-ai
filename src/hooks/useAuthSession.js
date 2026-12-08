'use client';

/**
 * Safe session hook containing ZERO @clerk/nextjs imports or hooks.
 * Clerk hooks live exclusively inside ClerkUserBadge.jsx when clerkEnabled === true.
 *
 * @param {boolean} [clerkEnabled=false]
 * @returns {{
 *   mode: 'clerk' | 'demo',
 *   clerkEnabled: boolean,
 *   user: { name: string, initials: string, subtitle: string, email: string },
 *   isAuthenticated: boolean
 * }}
 */
export function useAuthSession(clerkEnabled = false) {
  return {
    mode: clerkEnabled ? 'clerk' : 'demo',
    clerkEnabled: Boolean(clerkEnabled),
    user: {
      name: 'Aisha Khan',
      initials: 'AK',
      subtitle: 'BSc CS · Faisalabad',
      email: 'aisha.khan.cs@example.edu.pk',
    },
    isAuthenticated: true,
  };
}
