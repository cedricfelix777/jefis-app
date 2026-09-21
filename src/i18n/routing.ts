
import {defineRouting} from 'next-intl/routing';
import {createNavigation} from 'next-intl/navigation';

/**
 * @fileOverview Jefis Routing Manifest.
 * Defines supported locale nodes and navigation utilities for the ecosystem.
 * Hardened for Next.js 15 Static Export compatibility.
 */
export const routing = defineRouting({
  locales: ['en', 'fr', 'sw'],
  defaultLocale: 'en'
});

export const {Link, redirect, usePathname, useRouter, getPathname} =
  createNavigation(routing);
