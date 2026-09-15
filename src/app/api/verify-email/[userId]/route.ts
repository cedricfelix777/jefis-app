/**
 * @fileOverview Identity Verification Node (Decommissioned).
 * This endpoint has been migrated to a client-side routine in VerifyEmailClient.tsx
 * to support Next.js static exports (output: 'export').
 */

export const dynamic = 'force-static';

export function generateStaticParams() {
    // Audit Logic: Return empty array to satisfy build compiler for decommissioned dynamic node.
    return [];
}

export async function GET() {
    return new Response(JSON.stringify({ 
        message: "Endpoint decommissioned. Verification handled by client-side node." 
    }), {
        status: 410,
        headers: { 'Content-Type': 'application/json' }
    });
}
