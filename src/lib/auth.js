/**
 * Server-side Clerk configuration detector.
 * Validates both NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY and CLERK_SECRET_KEY so
 * CareerPilot AI falls back to Aisha Khan demo mode unless real keys are provided.
 * @returns {boolean}
 */
export function hasClerkServerKeys() {
  const publishableKey = (process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || '').trim();
  const secretKey = (process.env.CLERK_SECRET_KEY || '').trim();

  const hasPublishable =
    publishableKey.startsWith('pk_') &&
    publishableKey.length > 10 &&
    !publishableKey.includes('REPLACE_ME');
  const hasSecret =
    secretKey.startsWith('sk_') &&
    secretKey.length > 10 &&
    !secretKey.includes('REPLACE_ME');

  return Boolean(hasPublishable && hasSecret);
}

/**
 * Returns the default demo persona identity used when Clerk keys are absent.
 */
export const DEMO_PERSONA_USER = Object.freeze({
  name: 'Aisha Khan',
  initials: 'AK',
  subtitle: 'BSc CS · Faisalabad',
  email: 'aisha.khan.cs@example.edu.pk',
});
