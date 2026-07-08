import { redirect } from 'next/navigation';

/**
 * @fileOverview Root Coordinate Redirect.
 * Synchronizes users from the absolute root to the default localized node.
 */

export default function RootPage() {
  redirect('/en');
}
