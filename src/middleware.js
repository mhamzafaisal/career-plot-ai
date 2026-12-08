import { NextResponse } from 'next/server';
import { clerkMiddleware } from '@clerk/nextjs/server';
import { hasClerkServerKeys } from '@/lib/auth';

/**
 * Conditional Clerk middleware.
 * Evaluates hasClerkServerKeys() inside the request handler so clerkMiddleware()
 * is never invoked when Clerk environment keys are absent.
 */
export default function middleware(req, event) {
  if (!hasClerkServerKeys()) {
    return NextResponse.next();
  }
  return clerkMiddleware()(req, event);
}

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};
