import { NextResponse } from 'next/server';

/**
 * @fileOverview Decommissioned API Node.
 * NOTE: In Static Export environments (output: 'export'), Server API routes are not supported.
 * Search logic has been refactored to: src/hooks/useSocializeSearch.ts
 */

export const dynamic = 'force-static';

export async function POST() {
    return NextResponse.json({ 
        status: 'decommissioned',
        message: 'Logic refactored to client-side Firestore queries.'
    });
}
