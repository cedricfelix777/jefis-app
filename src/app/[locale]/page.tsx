import React from 'react';
import LocalePageView from './LocalePageView';

/**
 * @fileOverview Jefis Marketplace Hub (Entry Node)
 * Optimized for Static Export with generateStaticParams.
 * Next.js executes this node exclusively at build-time.
 */

export function generateStaticParams() {
  // Define supported language routes for pre-rendering
  return [
    { locale: 'en' },
    { locale: 'fr' },
    { locale: 'sw' } // Swahili target for Tanzanian environments
  ];
}

async function getInitialEcosystemPulse() {
    // This executes at build time to output zero-hydration static data
    return [
        "Jefis Ecosystem: Strategic branding unified. 🌿",
        "Estel AI: Real-time marketplace reasoning active. ✨",
        "Security: Verification Badge protocol hardened. 🛡️",
        "GIS Engine: Broad spatial bounding boxes deployed. 📍",
    ];
}

export default async function Page() {
  const newsItems = await getInitialEcosystemPulse();

  return <LocalePageView newsItems={newsItems} />;
}
