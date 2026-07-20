'use client';

import { usePathname } from 'next/navigation';

/**
 * @fileOverview Universal Visibility Hook for Jefis Floating Widgets.
 * Refactored to handle only Estel, as Lifestyle tools are now in the TopBar.
 * Performance: Uses simple boolean checks to minimize CPU cycles.
 */

export function useFloatingVisibility(scrollY: number = 0, isPlaying: boolean = false) {
  const pathname = usePathname();

  // 1. Define Route Archetypes
  const CHATBOT_VISIBLE_ROUTES = ['/', '/socialize', '/publish', '/publish/item', '/publish/post'];
  
  // Dynamic check for /profile/{id}
  const isProfileRoute = pathname.startsWith('/profile');
  
  const isChatbotVisibleRoute = CHATBOT_VISIBLE_ROUTES.includes(pathname) || isProfileRoute;

  // 2. Define Strict Hide Patterns
  const CHATBOT_HIDDEN_EXACT = ['/messages', '/publish/reel', '/gaming', '/onboarding'];
  const HIDDEN_PATTERN_ANY = ['/messages/', '/gaming/', '/onboarding/'];

  const isChatbotHidden = CHATBOT_HIDDEN_EXACT.includes(pathname) || 
                          HIDDEN_PATTERN_ANY.some(p => pathname.startsWith(p));
  
  // 3. Initial Logic Set
  let showChatbot = isChatbotVisibleRoute && !isChatbotHidden;

  // 4. Interaction-Specific Overrides
  
  // Reels Policy: AI only when paused to prevent overlapping interaction nodes
  if (pathname === '/reels') {
    showChatbot = !isPlaying;
  }

  // Feed Policy: High-Fidelity reveal after minor movement
  if (pathname === '/' || pathname === '/socialize') {
    // Reveal after 50px of scroll to ensure brand visibility first
    const isPastThreshold = scrollY > 50;
    showChatbot = isPastThreshold;
  }

  return { showChatbot };
}
