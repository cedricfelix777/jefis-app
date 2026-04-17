'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Sparkles, Trophy, Lock, Play, ArrowLeft, Gamepad2, Loader2, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function LogoCrushLobby() {
    const { user, firestore } = useFirebase();
    const router = useRouter();

    const statsRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return doc(firestore, 'users', user.uid, 'gameStats', 'logoCrush');
    }, [user, firestore]);

    const { data: stats, isLoading } = useDoc<any>(statsRef);
    const unlockedLevel = stats?.maxLevel || 1;

    const levels = Array.from({ length: 100 }, (_, i) => i + 1);

    if (isLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">
            <div className="flex items-center justify-between mb-8">
                <Button variant="ghost" onClick={() => router.push('/gaming')}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Exit
                </Button>
                <div className="bg-primary/10 px-4 py-2 rounded-full flex items-center gap-2 border border-primary/20">
                    <Trophy className="h-4 w-4 text-yellow-500" />
                    <span className="font-black text-primary uppercase text-xs">Progress: Level {unlockedLevel}</span>
                </div>
            </div>

            <div className="text-center mb-12">
                <div className="bg-primary/10 p-6 rounded-3xl inline-block mb-4 relative">
                    <Gamepad2 className="h-12 w-12 text-primary" />
                    <Sparkles className="absolute -top-2 -right-2 h-6 w-6 text-yellow-400 animate-pulse" />
                </div>
                <h1 className="text-5xl font-black italic uppercase tracking-tighter text-primary mb-2">Logo Crush</h1>
                <p className="text-muted-foreground font-medium">Match clusters of brand-inspired icons in this addictive puzzle.</p>
            </div>

            <Card className="border-2 border-primary/20 bg-primary/5">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                        Level Selector
                    </CardTitle>
                    <CardDescription>Master all 100 challenges to become the CEO of Crush.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-5 sm:grid-cols-10 gap-3">
                        {levels.map(lvl => {
                            const isLocked = lvl > unlockedLevel;
                            return (
                                <Button
                                    key={lvl}
                                    variant={isLocked ? 'outline' : 'default'}
                                    className={cn(
                                        "h-12 w-full p-0 font-black transition-all",
                                        isLocked ? "opacity-30 grayscale" : "shadow-md hover:scale-105"
                                    )}
                                    disabled={isLocked}
                                    onClick={() => router.push(`/gaming/logo-crush/${lvl}`)}
                                >
                                    {isLocked ? <Lock className="h-4 w-4" /> : lvl}
                                </Button>
                            );
                        })}
                    </div>
                    <div className="mt-10 text-center">
                        <Button size="lg" className="px-16 h-16 text-xl rounded-full gap-3 shadow-xl shadow-primary/20 animate-in fade-in zoom-in duration-500" onClick={() => router.push(`/gaming/logo-crush/${unlockedLevel}`)}>
                            <Play className="fill-current" /> Continue Journey
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
