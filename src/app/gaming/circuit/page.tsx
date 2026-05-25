'use client';

import React, { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Zap, Trophy, Lock, ArrowLeft, Users, Loader2, RotateCw, CheckCircle2, Settings2, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { audioManager } from '@/lib/audio-manager';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';

export default function CircuitLobbyPage() {
    const { user, firestore } = useFirebase();
    const router = useRouter();

    const statsRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return doc(firestore, 'users', user.uid, 'gameStats', 'circuit');
    }, [user, firestore]);

    const { data: stats, isLoading } = useDoc<any>(statsRef);
    const unlockedLevel = stats?.maxLevel || 1;

    const levels = Array.from({ length: 20 }, (_, i) => i + 1);

    if (isLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;

    return (
        <div className="min-h-screen flex flex-col p-4 pb-24 relative overflow-hidden bg-cover bg-fixed" style={{ 
            backgroundImage: 'linear-gradient(135deg, rgba(13, 148, 136, 0.95), rgba(15, 118, 110, 0.95)), url("data:image/svg+xml,%3Csvg width=\'40\' height=\'40\' viewBox=\'0 0 40 40\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M0 0h40v2H0V0zm0 2h2v38H0V2zm38 0h2v38h-2V2zM2 38h38v2H2v-2z\' fill=\'%23ffffff\' fill-opacity=\'0.08\'/%3E%3C/svg%3E")'
        }}>
            <div className="container max-w-4xl mx-auto py-12 z-10">
                <div className="flex items-center justify-between mb-8">
                    <Button variant="ghost" onClick={() => router.push('/gaming')} className="text-white hover:bg-white/10 rounded-full h-10 px-4">
                        <ArrowLeft className="mr-2 h-4 w-4" /> Back
                    </Button>
                    <div className="flex gap-2">
                        <InstructionsModal />
                        <Button variant="ghost" size="icon" className="rounded-full bg-white/10 h-10 w-10 text-white" onClick={() => router.push('/gaming')}>
                            <Settings2 className="h-5 w-5" />
                        </Button>
                    </div>
                </div>

                <div className="text-center mb-12">
                    <div className="bg-white/10 p-4 rounded-full inline-block mb-4 border border-white/20">
                        <Zap className="h-12 w-12 text-white animate-pulse" />
                    </div>
                    <h1 className="text-4xl font-headline font-bold text-white mb-2 uppercase tracking-tighter italic">Circuit Connect</h1>
                    <p className="text-white/60 font-bold uppercase tracking-widest text-xs">Restore Grid Efficiency</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <Card className="md:col-span-2 border-white/20 bg-white/10 backdrop-blur-md text-white rounded-[2rem]">
                        <CardHeader>
                            <CardTitle className="font-black italic uppercase tracking-tighter">Solo Journey</CardTitle>
                            <CardDescription className="text-white/60">20 levels of increasing engineering challenges.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-5 sm:grid-cols-6 gap-3">
                                {levels.map(lvl => {
                                    const isLocked = lvl > unlockedLevel;
                                    const isCurrent = lvl === unlockedLevel;
                                    const isCompleted = lvl < unlockedLevel;
                                    return (
                                        <button
                                            key={lvl}
                                            disabled={isLocked}
                                            onClick={() => {
                                                audioManager.playSFX('click');
                                                router.push(`/gaming/circuit/${lvl}`);
                                            }}
                                            className={cn(
                                                "h-14 rounded-2xl font-black transition-all border-4 flex items-center justify-center relative overflow-hidden",
                                                isLocked ? "bg-black/20 border-transparent opacity-20 cursor-not-allowed pointer-events-none" : 
                                                isCurrent ? "bg-white text-teal-900 border-orange-500 scale-105 shadow-xl animate-in zoom-in" :
                                                "bg-green-500/20 border-green-500/40 text-green-400"
                                            )}
                                        >
                                            {isLocked ? <Lock className="h-4 w-4" /> : lvl}
                                            {isCompleted && <CheckCircle2 className="absolute top-1 right-1 h-3 w-3" />}
                                            {isCurrent && <div className="absolute inset-0 border-2 border-orange-400/50 animate-pulse rounded-2xl" />}
                                        </button>
                                    );
                                })}
                            </div>
                        </CardContent>
                    </Card>

                    <div className="space-y-6">
                        <Card className="bg-blue-600 text-white border-none rounded-[2rem] shadow-xl overflow-hidden relative group">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform">
                                <Users className="h-24 w-24" />
                            </div>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-white font-black italic uppercase tracking-tighter">
                                    <Users className="h-5 w-5" />
                                    Power Race
                                </CardTitle>
                                <CardDescription className="text-blue-100 font-medium">Race a friend to complete circuits.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4 relative z-10">
                                <Button variant="secondary" className="w-full bg-white text-blue-600 font-black uppercase italic tracking-tighter" onClick={() => router.push('/gaming/circuit/multiplayer')}>
                                    Enter Arena
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}

function InstructionsModal() {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full bg-white/10 h-10 w-10 text-white"><HelpCircle className="h-5 w-5" /></Button>
            </DialogTrigger>
            <DialogContent className="rounded-[2.5rem] max-w-lg border-none shadow-2xl p-0 overflow-hidden bg-background">
                <div className="bg-teal-600 p-6 text-white text-center">
                    <Zap className="h-10 w-10 mx-auto mb-2" />
                    <h2 className="text-3xl font-black italic uppercase tracking-tighter">How to Play</h2>
                </div>
                <div className="p-8 space-y-6">
                    <div className="space-y-4">
                        <p className="text-sm font-bold uppercase tracking-widest text-teal-600">Simple Instructions:</p>
                        <ul className="space-y-3">
                            <li className="flex items-start gap-3">
                                <span className="h-5 w-5 rounded-full bg-teal-100 text-teal-600 flex items-center justify-center text-[10px] font-black shrink-0">1</span>
                                <p className="text-sm font-medium">Find the <span className="font-bold text-teal-600">Power Source</span> (the glowing box).</p>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="h-5 w-5 rounded-full bg-teal-100 text-teal-600 flex items-center justify-center text-[10px] font-black shrink-0">2</span>
                                <p className="text-sm font-medium">Tap each wire piece on the grid to <span className="font-bold text-teal-600">rotate</span> it 90 degrees.</p>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="h-5 w-5 rounded-full bg-teal-100 text-teal-600 flex items-center justify-center text-[10px] font-black shrink-0">3</span>
                                <p className="text-sm font-medium">Connect all wires until the power flows from the source to the <span className="font-bold text-teal-600">Circular Sink</span>.</p>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="h-5 w-5 rounded-full bg-teal-100 text-teal-600 flex items-center justify-center text-[10px] font-black shrink-0">4</span>
                                <p className="text-sm font-medium">When the sink turns <span className="font-bold text-teal-600">bright orange</span>, you win the level!</p>
                            </li>
                        </ul>
                    </div>

                    <div className="bg-teal-50 p-4 rounded-2xl border border-teal-100 flex items-start gap-3">
                        <CheckCircle2 className="h-5 w-5 text-teal-600 shrink-0 mt-0.5" />
                        <p className="text-xs font-bold text-teal-900 italic">Goal: Restore power to the entire system within the time limit. ⚡🏆</p>
                    </div>
                </div>
                <DialogFooter className="p-6 pt-0">
                    <Button className="w-full rounded-xl uppercase font-black tracking-tighter bg-teal-600 text-white" onClick={() => {}}>Got It</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
