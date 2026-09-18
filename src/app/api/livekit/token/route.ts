import { NextResponse } from 'next/server';

/**
 * @fileOverview Decommissioned API Node.
 * Static exports do not support server-side token generation.
 * Logic moved to Firebase Cloud Functions for production mobile.
 */

export const dynamic = 'force-static';

export async function GET() {
  return NextResponse.json({ 
    status: 'decommissioned',
    message: 'Token generation refactored to cloud pulse.'
  });
}
