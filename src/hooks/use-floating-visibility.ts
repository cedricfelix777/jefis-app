'use client';

import { usePathname } from 'next/navigation';

/**
 * @fileOverview Universal Visibility Hook for Jefis Floating Widgets.
 * Implements complex conditional logic based on route, scroll position, and interaction state.
 */

export function useFloatingVisibility(scrollY: number = 0, isPlaying: boolean = false) {
  const pathname = usePathname();

  // 1. Define Route Archetypes
  const CHATBOT_VISIBLE_ROUTES = ['/', '/socialize', '/publish', '/publish/item', '/publish/post'];
  const LIFESTYLE_VISIBLE_ROUTES = ['/', '/socialize', '/gaming'];
  
  // Dynamic check for /profile/{id}
  const isProfileRoute = pathname.startsWith('/profile');
  
  const isChatbotVisibleRoute = CHATBOT_VISIBLE_ROUTES.includes(pathname) || isProfileRoute;
  const isLifestyleVisibleRoute = LIFESTYLE_VISIBLE_ROUTES.includes(pathname);

  // 2. Define Strict Hide Patterns
  const CHATBOT_HIDDEN_EXACT = ['/messages', '/publish/reel', '/gaming', '/onboarding'];
  const HIDDEN_PATTERN_ANY = ['/messages/', '/gaming/', '/onboarding/'];

  const isChatbotHidden = CHATBOT_HIDDEN_EXACT.includes(pathname) || 
                          HIDDEN_PATTERN_ANY.some(p => pathname.startsWith(p));
  
  const isLifestyleHidden = HIDDEN_PATTERN_ANY.some(p => pathname.startsWith(p)) || 
                             pathname.startsWith('/gaming/');

  // 3. Initial Logic Set
  let showChatbot = isChatbotVisibleRoute && !isChatbotHidden;
  let showLifestyle = isLifestyleVisibleRoute && !isLifestyleHidden;

  // 4. Interaction-Specific Overrides
  
  // Reels Policy: AI only when paused, Lifestyle always hidden
  if (pathname === '/reels') {
    showChatbot = !isPlaying;
    showLifestyle = false;
  }

  // Feed Policy: Show only after scrolling past initial content (280px)
  if (pathname === '/' || pathname === '/socialize') {
    const isPastThreshold = scrollY > 280;
    showChatbot = isPastThreshold;
    showLifestyle = isPastThreshold;
  }

  return { showChatbot, showLifestyle };
}
