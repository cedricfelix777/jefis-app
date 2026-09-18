
/**
 * @fileOverview Decommissioned API Node.
 * Static exports do not support server-side API routes.
 * Logic refactored to: src/app/verify-email/VerifyEmailClient.tsx
 */
export const dynamic = 'force-static';

export async function GET() {
  return new Response(JSON.stringify({ status: 'decommissioned' }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
}
