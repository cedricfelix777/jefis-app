import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/request';

/**
 * @fileOverview Hardened Middleware for Jefis Ecosystem.
 * - Route Protection: Redirects unauthenticated users from sensitive coordinates.
 * - Matcher Isolation: Strictly excludes internal Next.js assets to prevent 'Failed to fetch' errors.
 */

export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // 1. CRITICAL: Secondary safety guard for internal RSC and static nodes
  // This prevents the middleware logic from running on background data fetches
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    searchParams.has('_rsc')
  ) {
    return NextResponse.next();
  }

  // 2. Route Protection Protocol
  const session = request.cookies.get('session');
  const protectedRoutes = ['/publish', '/messages', '/profile/edit', '/lifestyle', '/onboarding', '/admin'];
  const isProtected = protectedRoutes.some(route => pathname.startsWith(route));

  if (isProtected && !session) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('from', pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  // Strict Exclusion Matcher Pattern
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, logo.png, manifest.json (system files)
     * - api (serverless functions)
     */
    '/((?!_next/static|_next/image|api|favicon.ico|logo.png|manifest.json|.*\\..*).*)',
  ],
};
