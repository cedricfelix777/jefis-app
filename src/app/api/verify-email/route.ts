import { NextResponse } from 'next/server';

/**
 * @fileOverview Decommissioned API Node.
 * Logic refactored to client-side Firebase Auth protocol.
 */

export const dynamic = 'force-static';

export async function GET() {
  return NextResponse.json({ 
      status: 'decommissioned',
      message: 'Logic refactored to client-side pulse.'
  });
}
