"use client";

import { useState, useEffect } from 'react';
import { ref, onValue, off } from 'firebase/database';
import { database } from '@/firebase';

/**
 * @fileOverview High-Fidelity RTDB Counter Hook.
 * Synchronizes high-frequency numeric nodes (Likes, Views, Comments)
 * to keep UI latency below 50ms and reduce Firestore overhead.
 */
export function useRTDBCounter(postId: string, field: string, initialValue: number = 0) {
    const [count, setCount] = useState(initialValue);

    useEffect(() => {
        if (!database || !postId || !field) return;
        
        const countRef = ref(database, `counters/${postId}/${field}`);
        const unsubscribe = onValue(countRef, (snapshot) => {
            const val = snapshot.val();
            if (val !== null) {
                setCount(Number(val));
            }
        });
        
        return () => off(countRef, 'value', unsubscribe);
    }, [postId, field]);

    return count;
}
