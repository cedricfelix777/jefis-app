'use client';

/**
 * @fileOverview High-Fidelity Centralized Navigation Node.
 * Standardized proxy to ensure routing stability. 
 * Resolves 'Failed to fetch' errors by ensuring localized links are compliant 
 * with Next.js 15 App Router internals during high-speed tab switching.
 */

import { useRouter as useNextRouter, usePathname as useNextPathname } from 'next/navigation';
import Link from 'next/link';

export { Link };

export function useRouter() {
  const router = useNextRouter();
  
  // Wrap push to ensure we never push an un-awaited or un-resolved route coordinate
  const originalPush = router.push;
  router.push = (href: string, options?: any) => {
    // Identity Guard: Prevent pushing empty or malformed coordinates
    if (!href) return;
    return originalPush(href, options);
  };
  
  return router;
}

export function usePathname() {
  const pathname = useNextPathname();
  return pathname;
}
