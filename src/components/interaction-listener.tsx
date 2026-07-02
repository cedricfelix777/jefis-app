'use client';

import { useEffect, useRef } from 'react';
import { useInteractionStore } from '@/lib/store';

/**
 * @fileOverview Throttled background listener for global ecosystem interactions.
 * Optimized with requestAnimationFrame (rAF) to eliminate Main Thread blockage (INP).
 * Prevents "Neural Pulse Stalling" during heavy scroll events.
 */
export function InteractionListener() {
    // Atomic Selector: Bind only to the setter node
    const setScrollY = useInteractionStore(state => state.setScrollY);
    const ticking = useRef(false);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        const handleScroll = () => {
            if (!ticking.current) {
                // High-Fidelity Sync: Update state during the next frame calculation
                window.requestAnimationFrame(() => {
                    setScrollY(window.scrollY);
                    ticking.current = false;
                });
                ticking.current = true;
            }
        };

        // Passive listener ensures the scroll thread remains unblocked
        window.addEventListener('scroll', handleScroll, { passive: true });
        
        // Immediate Node Sync
        setScrollY(window.scrollY);

        return () => window.removeEventListener('scroll', handleScroll);
    }, [setScrollY]);

    return null;
}
