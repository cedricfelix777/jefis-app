/**
 * @fileOverview Decommissioned API Node.
 * Logic refactored to client-side page at /verify-email to support output: 'export'.
 */

export async function GET() {
  return new Response("This server node has been decommissioned. Use the client-side verify-email page.", { 
    status: 410,
    headers: { 'Content-Type': 'text/plain' }
  });
}
