'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Input } from './ui/input';
import { Search, Loader2, X, Zap } from 'lucide-react';
import { useSocializeStore } from '@/lib/stores/socializeStore';
import { cn } from '@/lib/utils';

/**
 * @fileOverview Simplified Search Input for Socialize.
 * Directly interacts with the local search state node.
 * Uses clear, user-friendly language for guidance.
 */
export function SocializeSearch() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [localQuery, setLocalQuery] = useState(searchParams.get('s_query') || '');
    
    // Sync local input with URL
    useEffect(() => {
        const handler = setTimeout(() => {
            const params = new URLSearchParams(searchParams.toString());
            if (localQuery.trim()) {
                params.set('s_query', localQuery);
            } else {
                params.delete('s_query');
            }
            router.push(`?${params.toString()}`, { scroll: false });
        }, 300);

        return () => clearTimeout(handler);
    }, [localQuery, router, searchParams]);

    return (
        <div className="relative flex-1 group max-w-md animate-in fade-in zoom-in-95 duration-500">
            <div className="absolute left-3 top-1/2 -translate-y-1/2">
                <Search className="h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            </div>
            <Input
                placeholder="Search posts, people, or topics..."
                className="pl-10 pr-10 rounded-full bg-muted/50 border-none h-11 focus-visible:ring-1"
                value={localQuery}
                onChange={(e) => setLocalQuery(e.target.value)}
                autoComplete="off"
            />
            {localQuery && (
                <button 
                    onClick={() => setLocalQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
                >
                    <X className="h-4 w-4" />
                </button>
            )}
            <div className="absolute -bottom-6 left-4 opacity-0 group-focus-within:opacity-40 transition-opacity">
                <p className="text-[8px] font-black uppercase tracking-widest text-primary flex items-center gap-1">
                    <Zap className="h-2 w-2" /> Fast & private search active
                </p>
            </div>
        </div>
    );
}
