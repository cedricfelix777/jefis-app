import React from 'react';
import LocalePageView from './LocalePageView';

/**
 * @fileOverview Jefis Marketplace Hub (Server Entry Node)
 * Next.js executes this function exclusively during 'npm run build'
 * to generate the static shell for each locale coordinate.
 */

export async function generateStaticParams() {
  // Define our supported language paths for the mobile static export
  return [
    { locale: 'en' },
    { locale: 'fr' },
    { locale: 'sw' }
  ];
}

export default async function Page() {
  // This executes on the server (or build machine) and returns the client-side view.
  // The resulting /out directory will contain pre-rendered HTML for each locale.
  return <LocalePageView />;
}
