
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, query, orderBy, limit } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Brain, Trophy, Play, Users, ArrowLeft, Loader2, Star, Info, Zap, Timer } from 'lucide-react';
import { useDoc } from '@/firebase';
import { cn } from '@/lib/utils';
import Image from 'next/image';

export default function MemoryLobbyPage() {
    const router = useRouter();
    const { user, firestore } = useFirebase();

    const statsRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return doc(firestore, 'users', user.uid, 'gameProgress', 'patternRecall');
    }, [user, firestore]);

    const { data: stats, isLoading: statsLoading } = useDoc<any>(statsRef);
    
    const leaderboardQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(
            collection(firestore, 'leaderboards', 'patternRecall', 'scores'), 
            orderBy('score', 'desc'), 
            limit(10)
        );
    }, [firestore]);

    const { data: topScores, isLoading: leadLoading } = useCollection<any>(leaderboardQuery);

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">
            <div className="flex items-center justify-between mb-8">
                <Button variant="ghost" onClick={() => router.push('/gaming')}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                <div className="bg-pink-500/10 px-4 py-2 rounded-full flex items-center gap-2 border border-pink-500/20">
                    <Trophy className="h-4 w-4 text-pink-500" />
                    <span className="font-black text-pink-500 uppercase text-[10px]">PB: {stats?.personalBest || 0}</span>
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
                        <CardTitle className="flex items-center gap-2 text-pink-600 text-base uppercase font-black italic">
                            How to Train
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <ul className="space-y-3 text-sm text-muted-foreground font-medium">
                            <li className="flex gap-2">
                                <Zap className="h-4 w-4 text-pink-500 shrink-0" />
                                <span>Watch the grid carefully as tiles flash in sequence.</span>
                            </li>
                            <li className="flex gap-2">
                                <Timer className="h-4 w-4 text-pink-500 shrink-0" />
                                <span>After the sequence, repeat the pattern in exact order.</span>
                            </li>
                            <li className="flex gap-2">
                                <Star className="h-4 w-4 text-pink-500 shrink-0" />
                                <span>Rounds add new tiles and increase speed!</span>
                            </li>
                        </ul>
                    </CardContent>
                </Card>

                <div className="space-y-6">
                    <Card className="border-pink-500/20 bg-pink-500/5 hover:shadow-lg transition-all group overflow-hidden">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 uppercase tracking-tighter italic">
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

                    <Card className="hover:shadow-lg transition-all border-blue-500/10">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 uppercase tracking-tighter italic">
                                <Users className="h-5 w-5 text-blue-500" /> Multiplayer Duel
                            </CardTitle>
                            <CardDescription>Challenge a friend in a synchronous memory race.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button variant="outline" className="w-full border-blue-500/50 text-blue-500 hover:bg-blue-50 font-bold h-12" onClick={() => router.push('/gaming/memory/multiplayer')}>
                                CHALLENGE A FRIEND
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <Card className="border-2 border-primary/10 bg-muted/5 max-w-2xl mx-auto">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base uppercase font-black italic">
                        <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                        Global Masters
                    </CardTitle>
                    <CardDescription>The sharpest minds in Simu Ze2.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                    {leadLoading ? (
                        <div className="space-y-3">
                            {[...Array(5)].map((_, i) => (
                                <div key={i} className="h-12 bg-muted/50 animate-pulse rounded-xl" />
                            ))}
                        </div>
                    ) : topScores && topScores.length > 0 ? (
                        topScores.map((entry: any, i: number) => (
                            <div key={entry.id} className={cn(
                                "flex items-center justify-between p-3 rounded-xl border transition-all",
                                entry.id === user?.uid ? "bg-pink-500/10 border-pink-500/20 scale-[1.02]" : "bg-card border-transparent"
                            )}>
                                <div className="flex items-center gap-3">
                                    <span className="font-black text-xs h-6 w-6 flex items-center justify-center rounded-full bg-muted text-muted-foreground">{i + 1}</span>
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
