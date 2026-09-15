import { NextResponse } from 'next/server';

/**
 * @fileOverview Decommissioned API Node.
 * Logic refactored to client-side page at /verify-email to support output: 'export'.
 * This flat node prevents build-time dynamic parameter errors.
 */

export async function GET() {
  return new NextResponse("This server node has been decommissioned. Use the client-side verify-email page.", { 
    status: 410,
    headers: { 'Content-Type': 'text/plain' }
  });
}
