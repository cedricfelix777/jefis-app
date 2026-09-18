
/**
 * @fileOverview Decommissioned API Node.
 * Static exports do not support server-side API routes.
 */
export const dynamic = 'force-static';

export async function POST() {
  return new Response(JSON.stringify({ status: 'decommissioned' }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
}
