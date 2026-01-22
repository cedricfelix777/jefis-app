
'use client';

import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { collection, where, query } from 'firebase/firestore';
import { useState, useEffect } from 'react';
import { IncomingCallNotification } from './incoming-call-notification';

// Represents a call document from Firestore
type Call = {
    id: string;
    callerName: string;
    callerAvatar: string;
    type: 'video' | 'audio';
    status: 'offered' | 'answered' | 'rejected' | 'ended';
};

export function IncomingCallProvider() {
    const { user, firestore } = useFirebase();
    const [incomingCall, setIncomingCall] = useState<Call | null>(null);

    const incomingCallsQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return query(
            collection(firestore, 'calls'),
            where('participants', 'array-contains', user.uid),
            where('receiverId', '==', user.uid),
            where('status', '==', 'offered')
        );
    }, [user, firestore]);

    const { data: calls } = useCollection<Call>(incomingCallsQuery);

    useEffect(() => {
        if (calls && calls.length > 0 && !incomingCall) {
            setIncomingCall(calls[0]); // Handle the first incoming call
        }
    }, [calls, incomingCall]);

    if (!incomingCall) {
        return null;
    }

    return (
        <IncomingCallNotification
            call={incomingCall}
            onClose={() => setIncomingCall(null)}
        />
    );
}
