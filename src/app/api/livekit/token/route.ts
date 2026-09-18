import { NextResponse } from 'next/server';

/**
 * @fileOverview Decommissioned API Node.
 * Token generation refactored to cloud pulse.
 */

export const dynamic = 'force-static';

export async function GET() {
  return NextResponse.json({ 
    status: 'decommissioned',
    message: 'Logic refactored to cloud pulse.'
  });
}
