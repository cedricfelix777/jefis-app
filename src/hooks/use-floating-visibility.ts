'use client';

import { usePathname } from 'next/navigation';

/**
 * @fileOverview Universal Visibility Hook for Jefis Floating Widgets.
 * Refactored to handle only Estel, as Lifestyle tools are now in the TopBar.
 * Performance: Uses simple boolean checks to minimize CPU cycles.
 * Hardened: Locale-aware path stripping to ensure visibility on /en/, /sw/, etc.
 */

export function useFloatingVisibility(scrollY: number = 0, isPlaying: boolean = false) {
  const pathname = usePathname();

  // 1. Normalize Path: Strip locale prefix (e.g. /en/socialize/ -> /socialize/)
  const segments = pathname.split('/').filter(Boolean);
  const isLocalePrefixed = ['en', 'sw', 'fr'].includes(segments[0]);
  const cleanPath = isLocalePrefixed 
    ? '/' + segments.slice(1).join('/')
    : pathname;
  
  // Ensure we handle both /path and /path/
  const normalizedPath = cleanPath.endsWith('/') ? cleanPath : `${cleanPath}/`;

  // 2. Define Route Archetypes (Trailing slash versions)
  const CHATBOT_VISIBLE_ROUTES = [
    '/', 
    '/socialize/', 
    '/publish/', 
    '/publish/item/', 
    '/publish/post/'
  ];
  
  // Dynamic check for /profile/{id}
  const isProfileRoute = normalizedPath.startsWith('/profile/');
  
  const isChatbotVisibleRoute = CHATBOT_VISIBLE_ROUTES.includes(normalizedPath) || isProfileRoute;

  // 3. Define Strict Hide Patterns
  const CHATBOT_HIDDEN_EXACT = ['/messages/', '/publish/reel/', '/gaming/', '/onboarding/'];
  const isChatbotHidden = CHATBOT_HIDDEN_EXACT.some(p => normalizedPath.startsWith(p));
  
  // 4. Final Logic Set
  let showChatbot = isChatbotVisibleRoute && !isChatbotHidden;

  // 5. Interaction-Specific Overrides
  
  // Reels Policy: AI only when paused
  if (normalizedPath.startsWith('/reels/')) {
    showChatbot = !isPlaying;
  }

  // NOTE: Scroll threshold removed to ensure immediate visibility on Hub land.

  return { showChatbot };
}
