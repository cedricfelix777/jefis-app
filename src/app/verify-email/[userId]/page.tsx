/**
 * @fileOverview Legacy dynamic route node (Decommissioned).
 * Refactored to src/app/verify-email/page.tsx for static export compliance.
 */

export const dynamic = 'force-static';

export function generateStaticParams() {
    // Audit Logic: Return empty array to satisfy build compiler for decommissioned dynamic node.
    return [];
}

export default function DecommissionedPage() {
    return null;
}
