
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, query, orderBy, limit } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Brain, Trophy, Play, Users, ArrowLeft, Loader2, Star, AlertCircle, WifiOff, Info, Zap, Timer } from 'lucide-react';
import { useDoc } from '@/firebase';
import { cn } from '@/lib/utils';
import Image from 'next/image';

/**
 * @fileOverview Lobby for Pattern Recall.
 * Features solo/multiplayer selection and a global leaderboard.
 */

export default function MemoryLobbyPage() {
    const router = useRouter();
    const { user, firestore } = useFirebase();
    const [showSlowConnection, setShowSlowConnection] = useState(false);

    const statsRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return doc(firestore, 'users', user.uid, 'gameStats', 'memory');
    }, [user, firestore]);

    const { data: stats, isLoading: statsLoading } = useDoc<any>(statsRef);
    
    const leaderboardQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(
            collection(firestore, 'leaderboards', 'memory', 'global'), 
            orderBy('score', 'desc'), 
            limit(10)
        );
    }, [firestore]);

    const { data: topScores, isLoading: leadLoading, error: leadError } = useCollection<any>(leaderboardQuery);

    // Connectivity watchdog
    useEffect(() => {
        if (statsLoading) {
            const timer = setTimeout(() => setShowSlowConnection(true), 5000);
            return () => clearTimeout(timer);
        } else {
            setShowSlowConnection(false);
        }
    }, [statsLoading]);

    if (user && statsLoading) {
        return (
            <div className="h-screen flex items-center justify-center p-6">
                <div className="flex flex-col items-center gap-6 text-center max-w-xs">
                    <div className="relative">
                        <Loader2 className="animate-spin h-12 w-12 text-pink-500" />
                        {showSlowConnection && (
                            <WifiOff className="absolute -bottom-2 -right-2 h-6 w-6 text-amber-500 animate-bounce" />
                        )}
                    </div>
                    <div className="space-y-2">
                        <p className="text-sm font-black uppercase tracking-widest text-pink-500">Synchronizing mental grids...</p>
                        {showSlowConnection && (
                            <p className="text-xs text-muted-foreground italic animate-in fade-in duration-1000">
                                Connection is taking longer than expected.
                            </p>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">
            <div className="flex items-center justify-between mb-8">
                <Button variant="ghost" onClick={() => router.push('/gaming')}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                <div className="bg-pink-500/10 px-4 py-2 rounded-full flex items-center gap-2 border border-pink-500/20">
                    <Trophy className="h-4 w-4 text-pink-500" />
                    <span className="font-black text-pink-500 uppercase text-[10px]">PB: {stats?.highScore || 0}</span>
                </div>
            </div>

            <div className="text-center mb-12">
                <div className="bg-pink-500/10 p-6 rounded-3xl inline-block mb-4 relative">
                    <Brain className="h-16 w-16 text-pink-500 animate-pulse" />
                </div>
                <h1 className="text-4xl font-headline font-bold text-primary mb-2 uppercase tracking-tight italic">Pattern Recall</h1>
                <p className="text-muted-foreground font-medium">Train your mind by repeating visual sequences as they grow.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
                {/* Instructions Section */}
                <Card className="border-pink-500/20 overflow-hidden">
                    <div className="relative h-48 w-full bg-pink-900">
                        <Image 
                            src="https://picsum.photos/seed/brain-training/600/300" 
                            alt="Brain Training" 
                            fill 
                            className="object-cover opacity-60" 
                            data-ai-hint="brain training"
                        />
                    </div>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-pink-600">
                            <Info className="h-5 w-5" />
                            How to Train
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <ul className="space-y-3 text-sm text-muted-foreground">
                            <li className="flex gap-2">
                                <Zap className="h-4 w-4 text-pink-500 shrink-0" />
                                <span><span className="font-bold text-foreground">Observe:</span> Watch the grid carefully as tiles flash in a specific sequence.</span>
                            </li>
                            <li className="flex gap-2">
                                <Timer className="h-4 w-4 text-pink-500 shrink-0" />
                                <span><span className="font-bold text-foreground">Repeat:</span> Once the sequence finishes, tap the tiles in the exact same order.</span>
                            </li>
                            <li className="flex gap-2">
                                <Star className="h-4 w-4 text-pink-500 shrink-0" />
                                <span><span className="font-bold text-foreground">Progress:</span> Every round adds a new tile to the sequence and increases the speed!</span>
                            </li>
                        </ul>
                    </CardContent>
                </Card>

                {/* Mode Selection */}
                <div className="space-y-6">
                    <Card className="border-pink-500/20 bg-pink-500/5 hover:shadow-lg transition-all group overflow-hidden h-[calc(50%-0.75rem)]">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Play className="h-5 w-5 text-pink-500 fill-current" /> Solo Marathon
                            </CardTitle>
                            <CardDescription>Infinite rounds. How far can you go?</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button className="w-full bg-pink-500 hover:bg-pink-600 font-black h-12 shadow-md" onClick={() => router.push('/gaming/memory/solo')}>
                                ENTER MARATHON
                            </Button>
                        </CardContent>
                    </Card>

                    <Card className="hover:shadow-lg transition-all border-blue-500/10 h-[calc(50%-0.75rem)]">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Users className="h-5 w-5 text-blue-500" /> Multiplayer Duel
                            </CardTitle>
                            <CardDescription>Race a friend for superior recall.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button variant="outline" className="w-full border-blue-500/50 text-blue-500 hover:bg-blue-50 font-bold h-12" onClick={() => router.push('/gaming/memory/multiplayer')}>
                                CHALLENGE A FRIEND
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* Leaderboard Section */}
            <Card className="border-2 border-primary/10 bg-muted/5 max-w-2xl mx-auto">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                        Global Masters
                    </CardTitle>
                    <CardDescription>The sharpest minds in Simu Ze2.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                    {leadError ? (
                        <div className="text-center py-10">
                            <AlertCircle className="h-8 w-8 text-muted-foreground mx-auto mb-2 opacity-50" />
                            <p className="text-sm text-muted-foreground italic">Leaderboard temporarily offline.</p>
                        </div>
                    ) : leadLoading ? (
                        <div className="space-y-3">
                            {[...Array(5)].map((_, i) => (
                                <div key={i} className="h-12 bg-muted/50 animate-pulse rounded-xl" />
                            ))}
                        </div>
                    ) : topScores && topScores.length > 0 ? (
                        topScores.map((entry: any, i: number) => (
                            <div key={entry.id} className={cn(
                                "flex items-center justify-between p-3 rounded-xl border transition-all",
                                entry.id === user?.uid ? "bg-pink-500/10 border-pink-500/20 scale-[1.02] shadow-sm" : "bg-card border-transparent"
                            )}>
                                <div className="flex items-center gap-3">
                                    <span className={cn(
                                        "font-black text-xs h-6 w-6 flex items-center justify-center rounded-full",
                                        i === 0 ? "bg-yellow-400 text-yellow-900" : 
                                        i === 1 ? "bg-slate-300 text-slate-700" :
                                        i === 2 ? "bg-orange-300 text-orange-900" : "bg-muted text-muted-foreground"
                                    )}>{i + 1}</span>
                                    <span className="font-bold truncate max-w-[120px] text-sm">{entry.displayName || 'Anonymous'}</span>
                                </div>
                                <span className="font-mono font-black text-pink-500 text-sm">RD {entry.score}</span>
                            </div>
                        ))
                    ) : (
                        <p className="text-center text-muted-foreground py-10 italic text-sm">No masters yet. Be the first!</p>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
