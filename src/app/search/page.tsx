'use client';

import React, { useState, useEffect, useTransition, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { 
    Search, 
    ArrowLeft, 
    Zap, 
    Loader2, 
    ShieldCheck, 
    User,
    ShoppingBag,
    ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { detectSearchIntent } from '@/ai/estel-client';
import { audioManager } from '@/lib/audio-manager';

/**
 * @fileOverview Standalone High-Velocity Search Screen.
 * Integrated with Client-Side AI for intent-based routing.
 */
export default function SearchPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [results, setResults] = useState<{users: any[], items: any[]}>({ users: [], items: [] });
    const [isPending, startTransition] = useTransition();

    const handleSearchPulse = useCallback(async (term: string) => {
        try {
            // 1. Detect Intent via Estel Client
            const result = await detectSearchIntent(term);
            
            if (result.redirectPath) {
                audioManager.playSFX('victory');
                toast({ 
                    title: "Intelligent Match ✨", 
                    description: `Redirecting to ${result.intent.replace('_', ' ')} node.`,
                    icon: <Zap className="h-4 w-4 text-primary" />
                });
                router.push(result.redirectPath);
                return;
            }

            // 2. Fallback: Execute Local Search
            const mockUsers = [
                { id: 'u1', name: 'Zanzibar_Trader', avatar: 'https://picsum.photos/seed/u1/100', role: 'Verified' },
                { id: 'u2', name: 'Arusha_Gamer', avatar: 'https://picsum.photos/seed/u2/100', role: 'Member' }
            ].filter(u => u.name.toLowerCase().includes(term.toLowerCase()));

            const mockItems = [
                { id: 'p1', title: 'iPhone 15 Pro', price: '3,200,000 TZS', city: 'Dar' },
                { id: 'p2', title: 'Toyota Land Cruiser', price: '120,000,000 TZS', city: 'Mwanza' }
            ].filter(i => i.title.toLowerCase().includes(term.toLowerCase()));

            setResults({ users: mockUsers, items: mockItems });
        } catch (e) {
            console.error("Neural search pulse interrupted.");
        } finally {
            setIsLoading(false);
        }
    }, [router, toast]);

    // Debounced Intelligence Pulse
    useEffect(() => {
        if (!query.trim()) {
            setResults({ users: [], items: [] });
            return;
        }

        setIsLoading(true);
        const handler = setTimeout(() => {
            handleSearchPulse(query);
        }, 500);

        return () => clearTimeout(handler);
    }, [query, handleSearchPulse]);

    return (
        <div className="fixed inset-0 z-[2000] bg-background flex flex-col animate-in slide-in-from-bottom-4 duration-500">
            <header className="p-4 border-b flex items-center gap-4 bg-background/95 backdrop-blur-md shrink-0">
                <Button variant="ghost" size="icon" className="rounded-full" onClick={() => router.back()}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div className="relative flex-1 group">
                    <Search className={cn("absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 transition-colors", isLoading ? "text-primary animate-pulse" : "text-muted-foreground")} />
                    <Input 
                        autoFocus
                        placeholder="Search people, listings, or vibes..." 
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="h-14 pl-12 rounded-2xl bg-muted/40 border-none shadow-inner text-lg font-black italic tracking-tighter"
                    />
                </div>
            </header>

            <ScrollArea className="flex-1 bg-muted/5">
                <div className="p-8 max-w-2xl mx-auto space-y-10">
                    {!query ? (
                        <div className="py-20 text-center space-y-4 opacity-20">
                            <div className="h-20 w-20 bg-muted rounded-[2rem] flex items-center justify-center mx-auto shadow-inner">
                                <Search className="h-10 w-10" />
                            </div>
                            <p className="text-[10px] font-black uppercase tracking-[0.4em]">Establish Search Node</p>
                        </div>
                    ) : (
                        <>
                            {results.users.length > 0 && (
                                <section className="space-y-4">
                                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-2">
                                        <User className="h-3 w-3" /> Members Identified
                                    </h3>
                                    <div className="grid gap-3">
                                        {results.users.map(u => (
                                            <Card key={u.id} className="rounded-2xl border-none shadow-sm hover:shadow-md transition-all active:scale-[0.98] cursor-pointer" onClick={() => router.push(`/profile/${u.id}/`)}>
                                                <CardContent className="p-4 flex items-center justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <Avatar className="h-10 w-10 border"><AvatarImage src={u.avatar} /><AvatarFallback>{u.name[0]}</AvatarFallback></Avatar>
                                                        <div><p className="font-black italic uppercase text-sm">{u.name}</p><p className="text-[9px] uppercase font-bold opacity-40">{u.role}</p></div>
                                                    </div>
                                                    <Zap className="h-4 w-4 text-primary opacity-20" />
                                                </CardContent>
                                            </Card>
                                        ))}
                                    </div>
                                </section>
                            )}

                            {results.items.length > 0 && (
                                <section className="space-y-4">
                                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-2">
                                        <ShoppingBag className="h-3 w-3" /> Marketplace Matches
                                    </h3>
                                    <div className="grid gap-3">
                                        {results.items.map(i => (
                                            <Card key={i.id} className="rounded-2xl border-none shadow-sm hover:shadow-md transition-all cursor-pointer" onClick={() => router.push(`/phones/${i.id}/`)}>
                                                <CardContent className="p-4 flex items-center justify-between">
                                                    <div>
                                                        <p className="font-black italic uppercase text-sm">{i.title}</p>
                                                        <p className="text-[9px] font-black text-primary mt-1">{i.price} • {i.city}</p>
                                                    </div>
                                                    <ChevronRight className="h-4 w-4 opacity-20" />
                                                </CardContent>
                                            </Card>
                                        ))}
                                    </div>
                                </section>
                            )}

                            {results.users.length === 0 && results.items.length === 0 && !isLoading && (
                                <div className="py-20 text-center opacity-20 italic">
                                    <p className="text-sm font-bold uppercase tracking-widest">No local coordinates match "{query}"</p>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </ScrollArea>

            <footer className="p-6 border-t bg-muted/20 text-center pb-12">
                 <div className="flex items-center justify-center gap-2 opacity-30">
                    <ShieldCheck className="h-4 w-4" />
                    <span className="text-[8px] font-black uppercase tracking-[0.4em]">Zero-Cloud-Read Pulse v1.0</span>
                 </div>
            </footer>
        </div>
    );
}
