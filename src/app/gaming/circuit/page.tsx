
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Zap, Trophy, Lock, Play, ArrowLeft, Users, Loader2, Info, RotateCw, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';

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

            {/* Instructions Card */}
            <Card className="mb-12 border-primary/20 overflow-hidden">
                <div className="grid md:grid-cols-2">
                    <div className="relative h-full min-h-[200px] bg-slate-900">
                        <Image 
                            src="https://picsum.photos/seed/circuit-board/800/400" 
                            alt="Circuit Board" 
                            fill 
                            className="object-cover opacity-50" 
                            data-ai-hint="circuit board"
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                            <Zap className="h-16 w-16 text-primary fill-primary/20" />
                        </div>
                    </div>
                    <div className="p-8 space-y-6">
                        <h2 className="text-2xl font-bold flex items-center gap-2 uppercase tracking-tighter">
                            <Info className="h-6 w-6 text-primary" />
                            How to Connect
                        </h2>
                        <ul className="space-y-4 text-sm text-muted-foreground">
                            <li className="flex gap-3">
                                <RotateCw className="h-5 w-5 text-primary shrink-0" />
                                <span><span className="font-bold text-foreground">Rotate:</span> Tap any tile to rotate it by 90 degrees.</span>
                            </li>
                            <li className="flex gap-3">
                                <Zap className="h-5 w-5 text-primary shrink-0" />
                                <span><span className="font-bold text-foreground">Flow:</span> Power flows from the <span className="text-yellow-500 font-bold uppercase">Source</span> terminal through connected tiles.</span>
                            </li>
                            <li className="flex gap-3">
                                <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />
                                <span><span className="font-bold text-foreground">Objective:</span> Connect the source to the <span className="text-blue-500 font-bold uppercase">Sink</span> terminal to restore power and complete the level.</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </Card>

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
                            Competitive Arena
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
