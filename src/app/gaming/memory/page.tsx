'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Brain, HelpCircle, Trophy, Zap, Timer, Star, CheckCircle2, Play } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { useLocalStorage } from '@/hooks/use-local-storage';

export default function MemoryLobbyPage() {
    const router = useRouter();
    const [pb] = useLocalStorage<number>('memory-pb', 0);

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4 pb-24 text-center space-y-12">
            <div className="flex items-center justify-between">
                <Button variant="ghost" onClick={() => router.push('/gaming')} className="rounded-full"><Zap className="h-4 w-4 mr-2"/> Hub</Button>
                <InstructionsModal />
            </div>

            <div className="space-y-4">
                <div className="bg-pink-500/10 p-6 rounded-3xl inline-block mb-4 relative">
                    <Brain className="h-16 w-16 text-pink-500 animate-pulse" />
                </div>
                <h1 className="text-4xl font-headline font-bold text-primary mb-2 uppercase tracking-tight italic">Pattern Recall</h1>
                <p className="text-muted-foreground font-medium">Train your mind by repeating visual sequences as they grow.</p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 max-w-2xl mx-auto">
                <Card className="rounded-[2rem] border-pink-500/20 bg-pink-500/5 p-8 flex flex-col items-center">
                    <Trophy className="h-12 w-12 text-yellow-500 mb-4" />
                    <p className="text-[10px] font-black uppercase text-muted-foreground">Personal Best</p>
                    <p className="text-4xl font-black text-primary italic">RD {pb}</p>
                </Card>
                <Card className="rounded-[2rem] border-primary/20 p-8 flex flex-col items-center justify-center">
                    <Button size="lg" className="h-16 px-12 rounded-full text-xl bg-pink-500 hover:bg-pink-600 font-black italic uppercase shadow-xl" onClick={() => router.push('/gaming/memory/solo')}>
                        <Play className="h-6 w-6 mr-2 fill-current" /> Play Solo
                    </Button>
                </Card>
            </div>
        </div>
    );
}

function InstructionsModal() {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full bg-muted/50 h-10 w-10"><HelpCircle className="h-5 w-5" /></Button>
            </DialogTrigger>
            <DialogContent className="rounded-[2.5rem] max-w-lg border-none shadow-2xl p-0 overflow-hidden">
                <div className="bg-pink-500 p-6 text-white text-center">
                    <Brain className="h-10 w-10 mx-auto mb-2" />
                    <h2 className="text-3xl font-black italic uppercase tracking-tighter">Memory Training</h2>
                </div>
                <div className="p-8 space-y-8 text-center">
                    <div className="space-y-4">
                        <StepItem num="1" icon={<Zap className="h-4 w-4"/>} text="Watch carefully as tiles flash in sequence." />
                        <StepItem num="2" icon={<Timer className="h-4 w-4"/>} text="Repeat the sequence exactly after it disappears." />
                        <StepItem num="3" icon={<Star className="h-4 w-4"/>} text="Complete the round to add a new tile and increase speed!" />
                    </div>

                    <div className="aspect-square w-32 mx-auto bg-muted rounded-2xl flex items-center justify-center border-4 border-dashed border-pink-500/20">
                         <div className="h-12 w-12 bg-pink-500 rounded-lg animate-pulse shadow-[0_0_20px_rgba(236,72,153,0.5)]" />
                    </div>
                </div>
                <DialogFooter className="p-6 pt-0">
                    <Button className="w-full rounded-xl uppercase font-black tracking-tighter bg-pink-500 hover:bg-pink-600" onClick={() => {}}>Understand</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function StepItem({ num, icon, text }: any) {
    return (
        <div className="flex items-start gap-3 text-left">
            <div className="h-6 w-6 rounded-full bg-pink-500/10 text-pink-600 flex items-center justify-center font-black text-xs shrink-0">{num}</div>
            <p className="text-sm font-medium leading-relaxed">{text}</p>
        </div>
    );
}
