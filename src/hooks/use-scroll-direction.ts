'use client';

import { useState, useEffect, useRef } from 'react';

/**
 * @fileOverview Custom hook to detect scroll direction and determine visibility.
 * Returns true (hidden) when scrolling down, false (visible) when scrolling up.
 * 
 * @param threshold - Minimum scroll distance to trigger a direction change (default 10px).
 * @param minOffset - Minimum scroll from top before hiding is allowed (default 50px).
 */
export function useScrollDirection(threshold = 10, minOffset = 50) {
  const [isHidden, setIsHidden] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const updateScrollDirection = () => {
      const currentScrollY = window.scrollY;
      
      // 1. Bounce Guard (iOS Safari)
      // Ignore negative scroll values from the elastic bounce effect
      if (currentScrollY < 0) return;

      // 2. Minimum Offset Guard: Stay visible near the top
      if (currentScrollY < minOffset) {
        setIsHidden(false);
        lastScrollY.current = currentScrollY;
        return;
      }

      // 3. Threshold Guard: Filter out jitter or micro-scrolling
      const diff = Math.abs(currentScrollY - lastScrollY.current);
      if (diff < threshold) return;

      // 4. Direction Logic
      if (currentScrollY > lastScrollY.current) {
        // Scrolling Down -> Hide Navigation
        setIsHidden(true);
      } else {
        // Scrolling Up -> Reveal Navigation
        setIsHidden(false);
      }

      lastScrollY.current = currentScrollY;
    };

    // Use passive listener for peak scrolling performance
    window.addEventListener('scroll', updateScrollDirection, { passive: true });
    return () => window.removeEventListener('scroll', updateScrollDirection);
  }, [threshold, minOffset]);

  return isHidden;
}
