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
 * Static Export Protocol: Define core category coordinates.
 */
export function generateStaticParams() {
  return [
    { categorySlug: 'electronics-motors' },
    { categorySlug: 'fashion-home' },
    { categorySlug: 'trade-services' },
    { categorySlug: 'life-events' }
  ];
}

export default function CategoryGroupPage({ params: paramsPromise }: { params: Promise<{ categorySlug: string }> }) {
    const { categorySlug } = React.use(paramsPromise);
    const searchParams = useSearchParams();
    const router = useRouter();
    const { firestore } = useFirebase();

    const [isPending, startTransition] = useTransition();
    const [sortBy, setSortBy] = useState<SortOption | any>('newest');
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
            const matchesLocation = selectedCities.length === 0 || selectedCities.includes(item.location?.city);
            return matchesPrice && matchesLocation;
        });
    }, [listings, priceRange, selectedCities]);

    const handleCityToggle = (city: string) => {
        setSelectedCities(prev => prev.includes(city) ? prev.filter(c => c !== city) : [...prev, city]);
    };

    const handleSortChange = (newSort: any) => {
        startTransition(() => {
            setSortBy(newSort);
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
                {subCategoryFilter && (
                    <>
                        <ChevronRight className="h-3 w-3 opacity-30" />
                        <span className="text-primary uppercase">{subCategoryFilter}</span>
                    </>
                )}
            </nav>

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b pb-8">
                <div className="space-y-1">
                    <h1 className="text-5xl font-black italic uppercase tracking-tighter text-primary">
                        {groupInfo.name}
                    </h1>
                    <div className="flex items-center gap-3">
                        <Badge variant="outline" className={cn(
                            "transition-all duration-300", 
                            (isLoading || isSyncing || isPending) ? "text-amber-500 border-amber-200 bg-amber-50/50" : "text-green-600 border-green-200"
                        )}>
                            {(isLoading || isSyncing || isPending) ? (
                                <span className="flex items-center gap-1.5"><Loader2 className="h-2.5 w-2.5 animate-spin" /> Syncing Signal</span>
                            ) : (
                                <span className="flex items-center gap-1.5"><Zap className="h-2.5 w-2.5 fill-current" /> Node Verified</span>
                            )}
                        </Badge>
                        <p className="text-muted-foreground font-medium italic text-sm">
                            {subCategoryFilter ? `Browsing verified ${subCategoryFilter} nodes.` : `Synchronizing ${groupInfo.name} collection.`}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" disabled={isPending} className="rounded-full h-11 px-6 gap-2 border-primary/20 flex-1 md:flex-none">
                                {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUpDown className="h-4 w-4" />}
                                <span className="font-bold text-xs uppercase tracking-tighter">Sort</span>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2 shadow-2xl">
                            <DropdownMenuLabel className="text-[10px] font-black uppercase opacity-40 ml-1">Sort Strategy</DropdownMenuLabel>
                            <SortItem label="Newest First" active={sortBy === 'newest'} onClick={() => handleSortChange('newest')} />
                            <SortItem label="Price: Low to High" active={sortBy === 'price-low'} onClick={() => handleSortChange('price-low')} />
                            <SortItem label="Price: High to Low" active={sortBy === 'price-high'} onClick={() => handleSortChange('price-high')} />
                        </DropdownMenuContent>
                    </DropdownMenu>

                    <Sheet open={isFilterOpen} onOpenChange={setIsFilterOpen}>
                        <SheetTrigger asChild>
                            <Button variant="outline" disabled={isPending} className={cn(
                                "rounded-full h-11 px-6 gap-2 border-primary/20 flex-1 md:flex-none",
                                (priceRange.min || priceRange.max || selectedCities.length > 0) && "bg-primary/5 border-primary"
                            )}>
                                <SlidersHorizontal className="h-4 w-4" />
                                <span className="font-bold text-xs uppercase tracking-tighter">Filter</span>
                            </Button>
                        </SheetTrigger>
                        <SheetContent className="w-full sm:max-w-md rounded-l-[3rem] p-0 flex flex-col">
                            <SheetHeader className="p-8 border-b bg-muted/20">
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                                            <Filter className="h-5 w-5" />
                                        </div>
                                        <SheetTitle className="text-3xl font-black italic uppercase tracking-tighter">Refine Hub</SheetTitle>
                                    </div>
                                    <Button variant="ghost" size="icon" onClick={() => setIsFilterOpen(false)}><X/></Button>
                                </div>
                            </SheetHeader>
                            <div className="flex-1 overflow-y-auto p-8 space-y-10">
                                <div className="space-y-4">
                                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Price Threshold (TZS)</Label>
                                    <div className="grid grid-cols-2 gap-4">
                                        <Input 
                                            placeholder="Min" 
                                            type="number" 
                                            value={priceRange.min} 
                                            onChange={e => setPriceRange(prev => ({...prev, min: e.target.value}))}
                                            className="h-12 rounded-xl"
                                        />
                                        <Input 
                                            placeholder="Max" 
                                            type="number" 
                                            value={priceRange.max} 
                                            onChange={e => setPriceRange(prev => ({...prev, max: e.target.value}))}
                                            className="h-12 rounded-xl"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Regional Focus</Label>
                                    <div className="grid grid-cols-2 gap-3">
                                        {countries[0].cities.map(city => (
                                            <div key={city.query} className="flex items-center space-x-2 bg-muted/30 p-3 rounded-xl border border-transparent hover:border-primary/20 transition-all">
                                                <Checkbox 
                                                    id={city.query} 
                                                    checked={selectedCities.includes(city.name)}
                                                    onCheckedChange={() => handleCityToggle(city.name)}
                                                />
                                                <label htmlFor={city.query} className="text-[10px] font-black uppercase leading-none cursor-pointer truncate">{city.name}</label>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <SheetFooter className="p-8 border-t bg-muted/10 grid grid-cols-2 gap-4">
                                <Button variant="outline" className="rounded-xl h-14 font-black uppercase tracking-tighter" onClick={() => { setPriceRange({min:'',max:''}); setSelectedCities([]); }}>Reset</Button>
                                <Button className="rounded-xl h-14 font-black uppercase tracking-tighter shadow-xl" onClick={() => setIsFilterOpen(false)}>Sync Results</Button>
                            </SheetFooter>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>

            {(isLoading || isPending) ? (
                <div className="flex flex-col items-center justify-center py-32 gap-4">
                    <Loader2 className="h-10 w-10 animate-spin text-primary" />
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Tuning Category Signal</p>
                </div>
            ) : filteredResults.length > 0 ? (
                <div className={cn(
                    "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 transition-opacity duration-500",
                    isSyncing ? "opacity-50" : "opacity-100"
                )}>
                    {filteredResults.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            ) : (
                <EmptyState 
                    title={`Coordinate Silent`} 
                    description={`No items detected in ${subCategoryFilter || groupInfo.name} at this moment. Try expanding your search.`}
                />
            )}
        </div>
    );
}

function SortItem({ label, active, onClick }: { label: string, active: boolean, onClick: () => void }) {
    return (
        <DropdownMenuItem onClick={onClick} className="rounded-xl h-11 flex items-center justify-between group">
            <span className={cn("font-bold text-sm", active ? "text-primary" : "text-muted-foreground")}>{label}</span>
            {active && <Check className="h-4 w-4 text-primary" />}
        </DropdownMenuItem>
    );
}
