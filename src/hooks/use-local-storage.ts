'use client';

import { useState, useEffect, useCallback } from 'react';

/**
 * @fileOverview Hardened Hydration-Safe LocalStorage Hook.
 * Resolves Hydration Mismatches by deferring localStorage reads until after client-side mount.
 */
export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((val: T) => T)) => void] {
    // 1. Always start with initialValue to match server-side HTML
    const [storedValue, setStoredValue] = useState<T>(initialValue);

    // 2. Client-side Synchronization Node
    useEffect(() => {
        try {
            const item = window.localStorage.getItem(key);
            if (item) {
                setStoredValue(JSON.parse(item));
            }
        } catch (error) {
            console.warn(`Jefis Logic: Error reading localStorage node “${key}”:`, error);
        }
    }, [key]);

    // 3. Persist values to the physical node
    const setValue = useCallback((value: T | ((val: T) => T)) => {
        try {
            setStoredValue((prev) => {
                const valueToStore = value instanceof Function ? value(prev) : value;
                if (typeof window !== 'undefined') {
                    window.localStorage.setItem(key, JSON.stringify(valueToStore));
                }
                return valueToStore;
            });
        } catch (error) {
            console.error(`Jefis Logic: Error writing to localStorage node “${key}”:`, error);
        }
    }, [key]);

    // 4. Cross-Tab Sync Pulse
    useEffect(() => {
        const handleStorageChange = (e: StorageEvent) => {
            if (e.key === key && e.newValue) {
                setStoredValue(JSON.parse(e.newValue));
            }
        };

        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, [key]);

    return [storedValue, setValue];
}
