import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/request';

/**
 * @fileOverview Middleware for Jefis Ecosystem.
 * - Route Protection: Redirects unauthenticated users from sensitive paths.
 * - Rate Limiting: Prevents brute-force attacks on auth endpoints.
 */

// Simple in-memory rate limiter simulation for the prototype
const rateLimitMap = new Map<string, { count: number; lastReset: number }>();
const RATE_LIMIT_THRESHOLD = 25; // Max requests
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute

export function middleware(request: NextRequest) {
  const ip = request.ip || 'unknown';
  const pathname = request.nextUrl.pathname;

  // 1. Rate Limiting for Auth Routes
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
      return new NextResponse('Too many requests. Please try again in a minute.', { status: 429 });
    }
  }

  // 2. Route Protection
  const session = request.cookies.get('session');
  
  // Sensitive management paths are protected
  // Note: /profile/[userId] is public, but /profile/edit is private.
  const protectedRoutes = ['/publish', '/messages', '/profile/edit', '/lifestyle', '/onboarding'];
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
  matcher: ['/publish/:path*', '/messages/:path*', '/profile/:path*', '/lifestyle/:path*', '/onboarding', '/login', '/signup'],
};
