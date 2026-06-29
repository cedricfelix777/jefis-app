'use client';

import { useEffect, useRef } from 'react';
import { useInteractionStore } from '@/lib/store';

/**
 * @fileOverview High-Performance Background listener for global ecosystem interactions.
 * Optimized with requestAnimationFrame (rAF) to eliminate Main Thread blockage.
 */
export function InteractionListener() {
    const setScrollY = useInteractionStore(state => state.setScrollY);
    const ticking = useRef(false);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        const handleScroll = () => {
            if (!ticking.current) {
                // Request a frame for the update to ensure it doesn't block user input
                window.requestAnimationFrame(() => {
                    setScrollY(window.scrollY);
                    ticking.current = false;
                });
                ticking.current = true;
            }
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        
        // Initial sync
        setScrollY(window.scrollY);

        return () => window.removeEventListener('scroll', handleScroll);
    }, [setScrollY]);

    return null;
}
