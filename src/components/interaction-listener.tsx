'use client';

import { useEffect } from 'react';
import { useInteractionStore } from '@/lib/store';

/**
 * @fileOverview Background listener for global ecosystem interactions.
 * Synchronizes scroll position with the global interaction store.
 */
export function InteractionListener() {
    const setScrollY = useInteractionStore(state => state.setScrollY);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        const handleScroll = () => {
            setScrollY(window.scrollY);
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        
        // Initial sync
        handleScroll();

        return () => window.removeEventListener('scroll', handleScroll);
    }, [setScrollY]);

    return null;
}
