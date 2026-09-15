/**
 * @fileOverview Decommissioned Dynamic API Node.
 * NOTE: Please manually delete this directory (src/app/api/verify-email/[userId]).
 * Dynamic API routes are not supported in static exports (output: 'export').
 */

export async function GET() {
  return new Response("Decommissioned Node", { status: 410 });
}
