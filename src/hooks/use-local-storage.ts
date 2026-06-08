'use client';

import { useState, useEffect, useCallback } from 'react';

/**
 * @fileOverview Hydration-safe LocalStorage Hook.
 * Ensures the initial render matches the server to prevent console errors,
 * then synchronizes with local storage after the component mounts.
 */
export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((val: T) => T)) => void] {
    // 1. Initialize with the initialValue (Safe for SSR and Hydration)
    const [storedValue, setStoredValue] = useState<T>(initialValue);

    // 2. Read from localStorage once the component has mounted on the client
    useEffect(() => {
        try {
            const item = window.localStorage.getItem(key);
            if (item) {
                setStoredValue(JSON.parse(item));
            }
        } catch (error) {
            console.warn(`Error reading localStorage key “${key}”:`, error);
        }
    }, [key]);

    // 3. Wrap the setter to persist values and ensure stability with useCallback
    const setValue = useCallback((value: T | ((val: T) => T)) => {
        try {
            setStoredValue((prev) => {
                // Allow value to be a function so we have same API as useState
                const valueToStore = value instanceof Function ? value(prev) : value;
                
                // Persist to local storage
                if (typeof window !== 'undefined') {
                    window.localStorage.setItem(key, JSON.stringify(valueToStore));
                }
                return valueToStore;
            });
        } catch (error) {
            console.error(`Error setting localStorage key “${key}”:`, error);
        }
    }, [key]);

    // 4. Synchronize state across multiple tabs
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
