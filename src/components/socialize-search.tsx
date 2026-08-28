'use client';

import React, { useState, useEffect, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Input } from './ui/input';
import { Search, Loader2, X, Zap, Hash, Users, Film, LayoutGrid } from 'lucide-react';
import { cn } from '@/lib/utils';
import { type SearchCategory } from '@/hooks/useSocializeSearch';

/**
 * @fileOverview High-Fidelity Localized Search for Socialize.
 * Features functional categories: All, People, Hashtags (Tags), Media.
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
            startTransition(() => {
                router.push(`?${params.toString()}`, { scroll: false });
            });
        }, 300);

        return () => clearTimeout(timeout);
    }, [localQuery, activeCategory, router, searchParams]);

    const handleCategoryClick = (cat: SearchCategory) => {
        startTransition(() => {
            setActiveCategory(cat);
        });
    };

    return (
        <div className="flex flex-col gap-3 w-full">
            {/* 1. HIGH-FIDELITY SEARCH BAR */}
            <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2">
                    {isPending ? (
                        <Loader2 className="h-5 w-5 animate-spin text-primary" />
                    ) : (
                        <Search className={cn(
                            "h-5 w-5 transition-colors duration-300",
                            isFocused ? "text-primary" : "text-muted-foreground"
                        )} />
                    )}
                </div>
                
                <Input
                    placeholder="Search people, tags, or media..."
                    className={cn(
                        "pl-12 pr-12 rounded-[1.5rem] bg-muted/40 border-2 border-transparent h-14 text-base font-bold transition-all shadow-inner placeholder:italic",
                        isFocused ? "bg-background border-primary/20 shadow-xl" : "hover:bg-muted/60"
                    )}
                    value={localQuery}
                    onChange={(e) => setLocalQuery(e.target.value)}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    autoComplete="off"
                />

                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center">
                    {localQuery && (
                        <button 
                            onClick={() => setLocalQuery('')}
                            className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-primary transition-all active:scale-90"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>
            </div>

            {/* 2. FUNCTIONAL CATEGORIES */}
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide px-1 pb-1">
                {CATEGORIES.map((cat) => (
                    <button
                        key={cat.id}
                        onClick={() => handleCategoryClick(cat.id)}
                        className={cn(
                            "flex items-center gap-2 px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap border-2",
                            activeCategory === cat.id 
                                ? "bg-primary text-white border-primary shadow-lg shadow-primary/20 scale-105" 
                                : "bg-card text-muted-foreground border-muted hover:border-primary/20"
                        )}
                    >
                        <cat.icon className="h-3.5 w-3.5" />
                        {cat.label}
                    </button>
                ))}
            </div>
        </div>
    );
}
