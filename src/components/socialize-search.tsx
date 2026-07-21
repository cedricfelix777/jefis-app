'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Input } from './ui/input';
import { Search, Loader2, X, Zap, Hash, Users, Film, LayoutGrid } from 'lucide-react';
import { cn } from '@/lib/utils';
import { type SearchCategory } from '@/hooks/useSocializeSearch';

/**
 * @fileOverview Modern Instant-Search UI for Socialize.
 * Features: Inline Clear (X), Debounce Spinner, and Category Pills.
 * Designed to mirror high-end social app search aesthetics.
 */

const CATEGORIES: { id: SearchCategory; icon: any; label: string }[] = [
    { id: 'All', icon: LayoutGrid, label: 'All' },
    { id: 'People', icon: Users, label: 'People' },
    { id: 'Hashtags', icon: Hash, label: 'Hashtags' },
    { id: 'Media', icon: Film, label: 'Media' },
];

export function SocializeSearch() {
    const router = useRouter();
    const searchParams = useSearchParams();
    
    const [localQuery, setLocalQuery] = useState(searchParams.get('s_query') || '');
    const [activeCategory, setActiveCategory] = useState<SearchCategory>(
        (searchParams.get('s_cat') as SearchCategory) || 'All'
    );
    const [isFocused, setIsFocused] = useState(false);

    // Sync state with URL node
    useEffect(() => {
        const params = new URLSearchParams(searchParams.toString());
        
        if (localQuery.trim()) params.set('s_query', localQuery);
        else params.delete('s_query');
        
        if (activeCategory !== 'All') params.set('s_cat', activeCategory);
        else params.delete('s_cat');

        const timeout = setTimeout(() => {
            router.push(`?${params.toString()}`, { scroll: false });
        }, 150);

        return () => clearTimeout(timeout);
    }, [localQuery, activeCategory, router, searchParams]);

    const handleCategoryClick = (cat: SearchCategory) => {
        setActiveCategory(cat);
        // Visual feedback
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
            navigator.vibrate(10);
        }
    };

    return (
        <div className="flex flex-col gap-3 w-full animate-in fade-in zoom-in-95 duration-500">
            {/* 1. Main Search Node */}
            <div className="relative group flex-1">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2">
                    <Search className={cn(
                        "h-4 w-4 transition-colors duration-300",
                        isFocused ? "text-primary" : "text-muted-foreground"
                    )} />
                </div>
                
                <Input
                    placeholder="Search people, tags, or posts..."
                    className={cn(
                        "pl-11 pr-10 rounded-2xl bg-muted/40 border-none h-12 text-sm font-medium transition-all focus-visible:ring-2 focus-visible:ring-primary/20",
                        isFocused && "bg-background shadow-lg"
                    )}
                    value={localQuery}
                    onChange={(e) => setLocalQuery(e.target.value)}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    autoComplete="off"
                />

                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                    {localQuery && (
                        <button 
                            onClick={() => setLocalQuery('')}
                            className="p-1 rounded-full hover:bg-muted text-muted-foreground hover:text-primary transition-all"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>
            </div>

            {/* 2. Category Pills Node */}
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide px-1 pb-1">
                {CATEGORIES.map((cat) => (
                    <button
                        key={cat.id}
                        onClick={() => handleCategoryClick(cat.id)}
                        className={cn(
                            "flex items-center gap-2 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap border-2",
                            activeCategory === cat.id 
                                ? "bg-primary text-white border-primary shadow-lg shadow-primary/20" 
                                : "bg-muted/30 text-muted-foreground border-transparent hover:border-primary/10"
                        )}
                    >
                        <cat.icon className="h-3 w-3" />
                        {cat.label}
                    </button>
                ))}
            </div>
            
            <div className="h-0 relative">
                <div className={cn(
                    "absolute -top-1 left-4 flex items-center gap-1.5 opacity-0 transition-opacity",
                    isFocused && localQuery && "opacity-40"
                )}>
                    <Zap className="h-2 w-2 text-primary" />
                    <span className="text-[8px] font-black uppercase tracking-widest text-primary">In-Memory Pulse Active</span>
                </div>
            </div>
        </div>
    );
}
