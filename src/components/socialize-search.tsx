'use client';

import React, { useState, useEffect, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Input } from './ui/input';
import { Search, Loader2, X, Zap, Hash, Users, Film, LayoutGrid } from 'lucide-react';
import { cn } from '@/lib/utils';
import { type SearchCategory } from '@/hooks/useSocializeSearch';

/**
 * @fileOverview Refined Modern Instant-Search UI for Socialize.
 * Optimized with useTransition for 60FPS fluid motion during filtering.
 */

const CATEGORIES: { id: SearchCategory; icon: any; label: string }[] = [
    { id: 'All', icon: LayoutGrid, label: 'All' },
    { id: 'People', icon: Users, label: 'People' },
    { id: 'Hashtags', icon: Hash, label: 'Tags' },
    { id: 'Media', icon: Film, label: 'Media' },
];

export function SocializeSearch() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [isPending, startTransition] = useTransition();
    
    const [localQuery, setLocalQuery] = useState(searchParams.get('s_query') || '');
    const [activeCategory, setActiveCategory] = useState<SearchCategory>(
        (searchParams.get('s_cat') as SearchCategory) || 'All'
    );
    const [isFocused, setIsFocused] = useState(false);

    useEffect(() => {
        const params = new URLSearchParams(searchParams.toString());
        
        if (localQuery.trim()) params.set('s_query', localQuery);
        else params.delete('s_query');
        
        if (activeCategory !== 'All') params.set('s_cat', activeCategory);
        else params.delete('s_cat');

        const timeout = setTimeout(() => {
            // Decouple navigation from input focus for smoothness
            startTransition(() => {
                router.push(`?${params.toString()}`, { scroll: false });
            });
        }, 150);

        return () => clearTimeout(timeout);
    }, [localQuery, activeCategory, router, searchParams]);

    const handleCategoryClick = (cat: SearchCategory) => {
        startTransition(() => {
            setActiveCategory(cat);
        });
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
            navigator.vibrate(10);
        }
    };

    return (
        <div className="flex flex-col gap-1.5 w-full animate-in fade-in zoom-in-95 duration-500">
            {/* 1. High-Visibility Search Input */}
            <div className="relative group">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2">
                    {isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin text-primary" />
                    ) : (
                        <Search className={cn(
                            "h-4 w-4 transition-colors duration-300",
                            isFocused ? "text-primary" : "text-muted-foreground"
                        )} />
                    )}
                </div>
                
                <Input
                    placeholder="Search people, tags, or posts..."
                    className={cn(
                        "pl-11 pr-10 rounded-xl bg-muted/60 border-2 border-transparent h-10 text-sm font-medium transition-all shadow-inner",
                        isFocused ? "bg-background border-primary/20 shadow-lg ring-4 ring-primary/5" : "hover:bg-muted/80"
                    )}
                    value={localQuery}
                    onChange={(e) => setLocalQuery(e.target.value)}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    autoComplete="off"
                />

                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center">
                    {localQuery && (
                        <button 
                            onClick={() => setLocalQuery('')}
                            className="p-1.5 rounded-full hover:bg-muted text-muted-foreground hover:text-primary transition-all active:scale-90"
                        >
                            <X className="h-3.5 w-3.5" />
                        </button>
                    )}
                </div>
            </div>

            {/* 2. Arranged Category Node */}
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide px-0.5">
                {CATEGORIES.map((cat) => (
                    <button
                        key={cat.id}
                        onClick={() => handleCategoryClick(cat.id)}
                        className={cn(
                            "flex items-center gap-1.5 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all whitespace-nowrap border",
                            activeCategory === cat.id 
                                ? "bg-primary text-white border-primary shadow-sm" 
                                : "bg-muted/30 text-muted-foreground border-transparent hover:border-muted/60"
                        )}
                    >
                        <cat.icon className="h-2.5 w-2.5" />
                        {cat.label}
                    </button>
                ))}
            </div>
        </div>
    );
}
