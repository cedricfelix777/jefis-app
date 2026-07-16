'use client';

import { useState, useEffect, useRef } from 'react';

/**
 * @fileOverview Hardened Scroll Direction Detector for Jefis Ecosystem.
 * 
 * Objectives:
 * 1. Eliminate Stuttering: Uses a delta threshold (10px) to buffer small movements.
 * 2. iOS Resilience: Ignores negative scroll values from the elastic bounce effect.
 * 3. Zero Lag: Utilizes passive listeners and rAF-synced state updates.
 */

export function useScrollDirection(threshold = 10, minOffset = 50) {
  const [isHidden, setIsHidden] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const updateScrollDirection = () => {
      const currentScrollY = window.scrollY;
      
      // 1. iOS Elastic Bounce Guard
      // Ignore negative values and prevent hiding when at the very top
      if (currentScrollY < 0) {
        setIsHidden(false);
        return;
      }

      // 2. Minimum Top Offset Guard
      // Keep the brand visible if we haven't scrolled significantly from the top
      if (currentScrollY < minOffset) {
        setIsHidden(false);
        lastScrollY.current = currentScrollY;
        return;
      }

      // 3. Delta Buffer (Threshold)
      // Filter out small jitters/micro-scrolling to prevent flickering
      const diff = Math.abs(currentScrollY - lastScrollY.current);
      if (diff < threshold) return;

      // 4. Direction Pulse
      if (currentScrollY > lastScrollY.current) {
        // Scrolling Down: Hide Node
        setIsHidden(true);
      } else {
        // Scrolling Up: Reveal Node
        setIsHidden(false);
      }

      lastScrollY.current = currentScrollY;
    };

    // Use passive listener for peak UI performance
    window.addEventListener('scroll', updateScrollDirection, { passive: true });
    
    return () => window.removeEventListener('scroll', updateScrollDirection);
  }, [threshold, minOffset]);

  return isHidden;
}
