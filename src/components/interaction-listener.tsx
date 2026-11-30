"use client";

import { useEffect, useRef } from 'react';
import { useInteractionStore } from '@/lib/store';

/**
 * @fileOverview High-Refresh Ecosystem Interaction Monitor.
 * Stripped of delta thresholds for sub-pixel animation smoothness.
 * Injects raw scroll telemetry into the CSS layer for GPU-accelerated effects.
 */
export function InteractionListener() {
    const setScrollY = useInteractionStore(state => state.setScrollY);
    const ticking = useRef(false);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        const handleScroll = () => {
            if (!ticking.current) {
                window.requestAnimationFrame(() => {
                    const currentY = window.scrollY;
                    
                    // High-Fidelity Telemetry: Instant broadcast to store and CSS
                    setScrollY(currentY);
                    document.documentElement.style.setProperty('--scroll-y', `${currentY}px`);
                    
                    ticking.current = false;
                });
                ticking.current = true;
            }
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, [setScrollY]);

    return null;
}