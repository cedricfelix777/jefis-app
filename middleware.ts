
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * @fileOverview Middleware for route protection.
 * Redirects unauthenticated users to the login page for sensitive routes.
 */

export function middleware(request: NextRequest) {
  // In this prototype, we check for a 'session' cookie.
  // In production, this would be a verified Firebase Session Cookie.
  const session = request.cookies.get('session');

  const protectedRoutes = ['/publish', '/messages', '/profile'];
  const isProtected = protectedRoutes.some(route => request.nextUrl.pathname.startsWith(route));

  if (isProtected && !session) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('from', request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/publish/:path*', '/messages/:path*', '/profile/:path*'],
};
