import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/request';

/**
 * @fileOverview Middleware for Jefis Ecosystem.
 * - Route Protection: Redirects unauthenticated users from sensitive paths.
 * - Rate Limiting: Prevents brute-force attacks on auth endpoints.
 * - RSC Guard: Ensures internal Next.js fetches are never intercepted to prevent "Failed to fetch" errors.
 */

// Simple in-memory rate limiter simulation for the prototype
const rateLimitMap = new Map<string, { count: number; lastReset: number }>();
const RATE_LIMIT_THRESHOLD = 25; 
const RATE_LIMIT_WINDOW = 60 * 1000;

export function middleware(request: NextRequest) {
  const ip = request.ip || 'unknown';
  const pathname = request.nextUrl.pathname;

  // 1. CRITICAL: Skip all internal Next.js nodes, static assets, and API routes.
  // This prevents the "Failed to fetch" error in fetch-server-response.js
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/favicon.ico') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // 2. Rate Limiting for Auth Routes
  const authRoutes = ['/login', '/signup', '/verify-email'];
  if (authRoutes.some(route => pathname.startsWith(route))) {
    const now = Date.now();
    const rateData = rateLimitMap.get(ip) || { count: 0, lastReset: now };

    if (now - rateData.lastReset > RATE_LIMIT_WINDOW) {
      rateData.count = 0;
      rateData.lastReset = now;
    }

    rateData.count++;
    rateLimitMap.set(ip, rateData);

    if (rateData.count > RATE_LIMIT_THRESHOLD) {
      return new NextResponse('Too many requests. Please try again in a moment.', { status: 429 });
    }
  }

  // 3. Route Protection
  const session = request.cookies.get('session');
  
  // Admin and sensitive management paths are protected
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
  // Use a strictly exclusive matcher to ensure RSC fetches and static assets are never blocked
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next (internal Next.js nodes)
     * - api (serverless functions)
     * - static files (favicon, manifest, etc.)
     */
    '/((?!_next|api|favicon.ico|logo.png|manifest.json|.*\\..*).*)',
  ],
};
