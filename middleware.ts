import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/request';

/**
 * @fileOverview Minimal Middleware for Jefis Ecosystem.
 * NOTE: In Static Export environments (output: 'export'), middleware only runs
 * on the development server or Vercel. In Capacitor/Mobile deployments, route 
 * protection is handled by AuthRouteGuard.tsx on the client.
 */

export function middleware(request: NextRequest) {
  // Allow all requests to pass. Redirection is handled by AuthRouteGuard.tsx
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|api|favicon.ico|logo.png|manifest.json|.*\\..*).*)',
  ],
};
