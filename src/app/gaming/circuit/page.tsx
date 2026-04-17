
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Zap, Trophy, Lock, Play, ArrowLeft, Users, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function CircuitLobbyPage() {
    const { user, firestore } = useFirebase();
    const router = useRouter();

    const statsRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return doc(firestore, 'users', user.uid, 'gameStats', 'circuit');
    }, [user, firestore]);

    const { data: stats, isLoading } = useDoc<any>(statsRef);
    const unlockedLevel = stats?.maxLevel || 1;

    const levels = Array.from({ length: 100 }, (_, i) => i + 1);

    if (isLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">
            <div className="flex items-center justify-between mb-8">
                <Button variant="ghost" onClick={() => router.push('/gaming')}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                <div className="bg-primary/10 px-4 py-2 rounded-full flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-yellow-500" />
                    <span className="font-bold text-primary">LVL {unlockedLevel}</span>
                </div>
            </div>

            <div className="text-center mb-12">
                <div className="bg-primary/10 p-4 rounded-full inline-block mb-4">
                    <Zap className="h-12 w-12 text-primary animate-pulse" />
                </div>
                <h1 className="text-4xl font-headline font-bold text-primary mb-2">Circuit Connect</h1>
                <p className="text-muted-foreground">Restore power to the grid by connecting the terminals.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                <Card className="md:col-span-2 border-primary/20 bg-primary/5">
                    <CardHeader>
                        <CardTitle>Solo Journey</CardTitle>
                        <CardDescription>100 levels of increasing engineering challenges.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                            {levels.slice(0, 50).map(lvl => {
                                const isLocked = lvl > unlockedLevel;
                                return (
                                    <Button
                                        key={lvl}
                                        variant={isLocked ? 'outline' : 'default'}
                                        className={cn(
                                            "h-12 w-full p-0 font-bold",
                                            isLocked && "opacity-40"
                                        )}
                                        disabled={isLocked}
                                        onClick={() => router.push(`/gaming/circuit/${lvl}`)}
                                    >
                                        {isLocked ? <Lock className="h-3 w-3" /> : lvl}
                                    </Button>
                                );
                            })}
                        </div>
                        <div className="mt-6 text-center">
                            <Button size="lg" className="px-12 rounded-full" onClick={() => router.push(`/gaming/circuit/${unlockedLevel}`)}>
                                <Play className="mr-2 h-4 w-4" /> Continue Adventure
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-blue-600 text-white border-none">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-white">
                            <Users className="h-5 w-5" />
                            Power Race
                        </CardTitle>
                        <CardDescription className="text-blue-100">Race a friend to complete 5 random circuits.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="bg-white/10 p-4 rounded-lg text-sm italic">
                            "The fastest engineer wins the contract!"
                        </div>
                        <Button variant="secondary" className="w-full bg-white text-blue-600 font-bold" onClick={() => router.push('/gaming/circuit/multiplayer')}>
                            Enter Competitive Arena
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
