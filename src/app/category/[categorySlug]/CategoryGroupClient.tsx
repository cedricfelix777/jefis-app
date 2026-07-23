'use client';

import React, { useMemo, useState, useTransition } from 'react';
import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy, limit } from 'firebase/firestore';
import { ProductCard } from '@/components/product-card';
import { EmptyState } from '@/components/empty-state';
import { mainGroups } from '@/components/category-nav';
import { Button } from '@/components/ui/button';
import { 
    ChevronRight, 
    Home, 
    SlidersHorizontal, 
    ArrowUpDown, 
    Check, 
    Loader2, 
    Filter,
    X,
    Zap
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useSearchParams, useRouter } from 'next/navigation';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetFooter } from '@/components/ui/sheet';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { countries } from '@/lib/filterConfig';
import { Badge } from '@/components/ui/badge';

/**
 * @fileOverview High-Fidelity Category Group Engine.
 * Optimized with useTransition for fluid sort/filter shifts.
 */
export function CategoryGroupClient({ params }: { params: { categorySlug: string } }) {
    const { categorySlug } = params;
    const searchParams = useSearchParams();
    const router = useRouter();
    const { firestore } = useFirebase() || {};

    const [isPending, startTransition] = useTransition();
    const [sortBy, setSortBy] = useState<any>('newest');
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [priceRange, setPriceRange] = useState({ min: '', max: '' });
    const [selectedCities, setSelectedCities] = useState<string[]>([]);

    const subCategoryFilter = searchParams.get('subCategory');

    const groupInfo = useMemo(() => {
        return mainGroups.find(g => g.query === categorySlug) || { name: "Ecosystem", subCategories: [] };
    }, [categorySlug]);

    const listingsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        
        let q = query(collection(firestore, 'listings'));

        if (subCategoryFilter) {
            q = query(q, where('category', '==', subCategoryFilter));
        } else if (groupInfo.subCategories && groupInfo.subCategories.length > 0) {
            q = query(q, where('category', 'in', groupInfo.subCategories));
        }

        if (sortBy === 'newest') q = query(q, orderBy('createdAt', 'desc'));
        if (sortBy === 'price-low') q = query(q, orderBy('price', 'asc'));
        if (sortBy === 'price-high') q = query(q, orderBy('price', 'desc'));

        return query(q, limit(40));
    }, [firestore, groupInfo, subCategoryFilter, sortBy]);

    const { data: listings, isLoading, isSyncing } = useCollection(listingsQuery);

    const filteredResults = useMemo(() => {
        if (!listings) return [];
        return listings.filter(item => {
            const matchesPrice = (!priceRange.min || item.price >= Number(priceRange.min)) &&
                                 (!priceRange.max || item.price <= Number(priceRange.max));
            const matchesLocation = selectedCities.length === 0 || (item.location && selectedCities.includes(item.location.city));
            return matchesPrice && matchesLocation;
        });
    }, [listings, priceRange, selectedCities]);

    const handleSortChange = (val: string) => {
        startTransition(() => {
            setSortBy(val);
        });
    };

    return (
        <div className="container py-8 space-y-8 animate-in fade-in duration-500">
            <nav className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-muted-foreground mb-4">
                <Link href="/" className="hover:text-primary flex items-center gap-1 transition-colors">
                    <Home className="h-3 w-3" /> Hub
                </Link>
                <ChevronRight className="h-3 w-3 opacity-30" />
                <span className="text-primary italic">{groupInfo.name}</span>
            </nav>

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b pb-8">
                <div className="space-y-1">
                    <h1 className="text-5xl font-black italic uppercase tracking-tighter text-primary">{groupInfo.name}</h1>
                    <Badge variant="outline" className={cn(isLoading || isSyncing || isPending ? "text-amber-500" : "text-green-600")}>
                        {isLoading || isSyncing || isPending ? "Syncing Signal" : "Node Verified"}
                    </Badge>
                </div>
                
                <div className="flex items-center gap-3">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" className="rounded-full gap-2 border-primary/10">
                                <ArrowUpDown className="h-4 w-4" /> 
                                <span className="text-xs font-bold uppercase">Sort</span>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="rounded-xl p-2 min-w-[160px]">
                            <DropdownMenuItem onClick={() => handleSortChange('newest')} className="rounded-lg gap-2">
                                <Clock className="h-4 w-4" /> Newest
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleSortChange('price-low')} className="rounded-lg gap-2">
                                <TrendingUp className="h-4 w-4" /> Price Low
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleSortChange('price-high')} className="rounded-lg gap-2">
                                <TrendingDown className="h-4 w-4" /> Price High
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            {(isLoading || isPending) ? (
                <div className="flex items-center justify-center py-32 flex-col gap-4">
                    <Loader2 className="animate-spin text-primary h-8 w-8 opacity-20" />
                    <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Re-indexing Category Node</p>
                </div>
            ) : filteredResults.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {filteredResults.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            ) : (
                <EmptyState title="Coordinate Silent" description="No items detected in this category." />
            )}
        </div>
    );
}

function Clock(props: any) {
    return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
}

function TrendingUp(props: any) {
    return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 7 13.5 16 8.5 11 2 17"/><polyline points="16 7 22 7 22 13"/></svg>
}

function TrendingDown(props: any) {
    return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 17 13.5 8 8.5 13 2 7"/><polyline points="16 17 22 17 22 11"/></svg>
}
