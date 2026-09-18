import { NextResponse } from 'next/server';

/**
 * @fileOverview Decommissioned API Node.
 * NOTE: In Static Export environments (output: 'export'), Server API routes are not supported.
 * Verification logic has been refactored to: src/app/verify-email/VerifyEmailClient.tsx
 */

export const dynamic = 'force-static';

export async function POST() {
  return NextResponse.json({ 
      status: 'decommissioned',
      message: 'Logic refactored to client-side Firebase Auth protocol.'
  });
}

export async function GET() {
    return NextResponse.json({ status: 'decommissioned' });
}
