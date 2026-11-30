"use client";

import { usePathname } from 'next/navigation';

/**
 * @fileOverview Universal Visibility Hook for Estel AI.
 * Resilient to locale prefixes and trailing slashes.
 */

export function useFloatingVisibility(scrollY: number = 0, isPlaying: boolean = false) {
  const pathname = usePathname();

  // 1. Normalize Path: Strip locale prefix (e.g. /en/socialize/ -> /socialize/)
  const segments = pathname.split('/').filter(Boolean);
  const isLocalePrefixed = ['en', 'sw', 'fr'].includes(segments[0]);
  const cleanPath = isLocalePrefixed 
    ? '/' + segments.slice(1).join('/')
    : pathname;
  
  const normalizedPath = cleanPath.endsWith('/') ? cleanPath : `${cleanPath}/`;

  // 2. Define Route Archetypes
  const VISIBLE_ROUTES = [
    '/', 
    '/socialize/', 
    '/publish/', 
    '/feeds/'
  ];
  
  const isVisibleRoute = VISIBLE_ROUTES.includes(normalizedPath) || normalizedPath.startsWith('/profile/');

  // 3. Define Strict Hide Patterns
  const HIDDEN_PATTERNS = ['/messages/', '/publish/reel/', '/gaming/', '/onboarding/'];
  const isHidden = HIDDEN_PATTERNS.some(p => normalizedPath.startsWith(p));
  
  let showChatbot = isVisibleRoute && !isHidden;

  // 4. Reels Override: Force hide in Reels section (Standalone or Hub Tab)
  if (normalizedPath.startsWith('/reels/') || isPlaying) {
    showChatbot = false;
  }

  return { showChatbot };
}
