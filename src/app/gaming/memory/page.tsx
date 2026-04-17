
'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, query, orderBy, limit } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Brain, Trophy, Play, Users, ArrowLeft, Loader2, Star, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useDoc } from '@/firebase';

export default function MemoryLobbyPage() {
    const router = useRouter();
    const { user, firestore } = useFirebase();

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

    if (statsLoading || (leadLoading && !leadError)) {
        return (
            <div className="h-screen flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="animate-spin h-8 w-8 text-primary" />
                    <p className="text-sm text-muted-foreground animate-pulse font-bold">Synchronizing mental grids...</p>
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
                <div className="bg-pink-500/10 px-4 py-2 rounded-full flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-pink-500" />
                    <span className="font-bold text-pink-500">BEST: {stats?.highScore || 0}</span>
                </div>
            </div>

            <div className="text-center mb-12">
                <div className="bg-pink-500/10 p-6 rounded-3xl inline-block mb-4">
                    <Brain className="h-16 w-16 text-pink-500 animate-pulse" />
                </div>
                <h1 className="text-4xl font-headline font-bold text-primary mb-2">Pattern Recall</h1>
                <p className="text-muted-foreground">Train your mind by repeating visual sequences.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Mode Selection */}
                <div className="space-y-6">
                    <Card className="border-pink-500/20 bg-pink-500/5 hover:shadow-lg transition-all">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Play className="h-5 w-5 text-pink-500" /> Solo Marathon
                            </CardTitle>
                            <CardDescription>Infinite rounds. How far can you remember?</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button className="w-full bg-pink-500 hover:bg-pink-600 font-bold" onClick={() => router.push('/gaming/memory/solo')}>
                                Start Training
                            </Button>
                        </CardContent>
                    </Card>

                    <Card className="hover:shadow-lg transition-all">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Users className="h-5 w-5 text-blue-500" /> Multiplayer Duel
                            </CardTitle>
                            <CardDescription>Race a friend to see who has the better memory.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button variant="outline" className="w-full border-blue-500/50 text-blue-500 hover:bg-blue-50" onClick={() => router.push('/gaming/memory/multiplayer')}>
                                Challenge a Friend
                            </Button>
                        </CardContent>
                    </Card>
                </div>

                {/* Leaderboard */}
                <Card className="border-2 border-primary/10">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                            Global Masters
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {leadError ? (
                            <div className="text-center py-8">
                                <p className="text-sm text-muted-foreground italic">Leaderboard temporarily offline. Keep training!</p>
                            </div>
                        ) : topScores && topScores.length > 0 ? (
                            topScores.map((entry, i) => (
                                <div key={entry.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-xl">
                                    <div className="flex items-center gap-3">
                                        <span className="font-black text-muted-foreground/50">{i + 1}</span>
                                        <span className="font-bold truncate max-w-[120px]">{entry.displayName || 'Anonymous'}</span>
                                    </div>
                                    <span className="font-mono font-black text-primary">RD {entry.score}</span>
                                </div>
                            ))
                        ) : (
                            <p className="text-center text-muted-foreground py-8 italic">No scores yet. Be the first!</p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
