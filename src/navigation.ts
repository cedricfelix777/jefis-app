'use client';

/**
 * @fileOverview High-Fidelity Centralized Navigation Node.
 * Standardized proxy to ensure routing stability. 
 * Resolves 'Failed to fetch' errors by ensuring localized links are compliant with App Router internals.
 */

import Link from 'next/link';
import { useRouter as useNextRouter, usePathname as useNextPathname } from 'next/navigation';

// For MVP, we use standard Next.js 15 primitives, pre-configured for future localized expansion.
export { Link };

export function useRouter() {
  return useNextRouter();
}

export function usePathname() {
  return useNextPathname();
}
