import { NextResponse } from 'next/server';

/**
 * @fileOverview Decommissioned API Node.
 * Static exports do not support server-side Node.js endpoints.
 */

export const dynamic = 'force-static';

export async function GET() {
  return NextResponse.json({ status: 'decommissioned' });
}
