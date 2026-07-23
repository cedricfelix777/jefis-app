import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * @fileOverview Unified Middleware for Jefis Ecosystem.
 * Standardized with root node to ensure consistent routing behavior.
 */

export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // 1. Internal Asset Guard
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
  matcher: [
    '/((?!_next/static|_next/image|api|favicon.ico|logo.png|manifest.json|.*\\..*).*)',
  ],
};
