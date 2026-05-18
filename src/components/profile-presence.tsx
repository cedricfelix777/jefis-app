
'use client';

import React, { useState, useEffect } from 'react';
import { useFirebase } from '@/firebase';
import { subscribeToPresence } from '@/lib/presence-service';
import { cn } from '@/lib/utils';
import { RelativeTime } from './relative-time';

interface ProfilePresenceProps {
    userId: string;
    className?: string;
    showText?: boolean;
}

export function ProfilePresence({ userId, className, showText = true }: ProfilePresenceProps) {
    const { database } = useFirebase();
    const [status, setStatus] = useState<{ online: boolean, lastSeen: number } | null>(null);

    useEffect(() => {
        if (!database || !userId) return;
        const unsubscribe = subscribeToPresence(database, userId, setStatus);
        return () => unsubscribe();
    }, [database, userId]);

    if (!status) return null;

    return (
        <div className={cn("flex items-center gap-2", className)}>
            <div className={cn(
                "h-2.5 w-2.5 rounded-full border-2 border-background shadow-sm",
                status.online ? "bg-green-500 animate-pulse" : "bg-slate-300"
            )} />
            {showText && (
                <span className="text-[9px] font-black uppercase tracking-widest opacity-60">
                    {status.online ? 'Active now' : <span>Last seen <RelativeTime date={status.lastSeen} /></span>}
                </span>
            )}
        </div>
    );
}
