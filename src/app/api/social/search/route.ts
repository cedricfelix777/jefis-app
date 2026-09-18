import { NextResponse } from 'next/server';

/**
 * @fileOverview Decommissioned API Node.
 * Search logic refactored to client-side Firestore queries and Estel AI Client.
 */

export const dynamic = 'force-static';

export async function GET() {
    return NextResponse.json({ 
        status: 'decommissioned',
        message: 'Logic refactored to client-side pulse.'
    });
}
