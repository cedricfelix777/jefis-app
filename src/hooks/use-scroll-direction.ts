"use client";

import { useState, useEffect, useRef } from 'react';

/**
 * @fileOverview High-Refresh Scroll Direction Detector.
 * Stripped of delta throttling to ensure 60FPS fluid UI transitions.
 */

export function useScrollDirection(minOffset = 50) {
  const [isHidden, setIsHidden] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const updateScrollDirection = () => {
      const currentScrollY = window.scrollY;
      
      // 1. iOS Elastic Bounce Guard
      if (currentScrollY < 0) {
        setIsHidden(false);
        return;
      }

      // 2. Minimum Top Offset Guard
      if (currentScrollY < minOffset) {
        setIsHidden(false);
        lastScrollY.current = currentScrollY;
        return;
      }

      // 3. High-Refresh Direction Pulse (No Threshold)
      if (currentScrollY > lastScrollY.current) {
        setIsHidden(true);
      } else {
        setIsHidden(false);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', updateScrollDirection, { passive: true });
    
    return () => window.removeEventListener('scroll', updateScrollDirection);
  }, [minOffset]);

  return isHidden;
}