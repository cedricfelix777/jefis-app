'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
    ArrowLeft, 
    Brain, 
    Users, 
    HelpCircle, 
    Trophy,
    ArrowRight,
    Zap,
    Grid3X3,
    CheckCircle2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import Image from 'next/image';

export default function CheckersLobby() {
    const router = useRouter();
    const [mode, setMode] = useState<'solo' | 'multiplayer' | null>(null);

    if (!mode) {
        return (
            <div className="container max-w-4xl mx-auto py-12 px-4 pb-24 text-center space-y-12 animate-in fade-in">
                <div className="flex items-center justify-between">
                    <Button variant="ghost" onClick={() => router.push('/gaming')} className="rounded-full">
                        <ArrowLeft className="mr-2 h-4 w-4" /> Hub
                    </Button>
                    <InstructionsModal />
                </div>

                <div className="space-y-4">
                    <h1 className="text-6xl font-black italic uppercase tracking-tighter text-primary">Checkers</h1>
                    <p className="text-muted-foreground uppercase tracking-widest text-xs font-bold">Tactical Conquest</p>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                    <ModeCard 
                        title="Solo Battle"
                        icon={<Brain className="h-12 w-12 text-primary" />}
                        desc="Play against Estel AI. Jumps are mandatory, no mercy. 30 levels of progression."
                        onClick={() => router.push('?mode=solo')}
                    />
                    <ModeCard 
                        title="Duo Duel"
                        icon={<Users className="h-12 w-12 text-blue-500" />}
                        desc="Challenge a real mind via room code. Synchronous live play with professional rules."
                        onClick={() => router.push('?mode=multiplayer')}
                    />
                </div>
            </div>
        );
    }

    return null; // Logic handled by existing searchParams listeners
}

function ModeCard({ title, icon, desc, onClick }: any) {
    return (
        <Card className="hover:shadow-2xl transition-all cursor-pointer group rounded-[2.5rem] border-2 border-transparent hover:border-primary/20 bg-card text-left" onClick={onClick}>
            <CardHeader className="p-8 pb-4 flex flex-row items-center gap-6">
                <div className="h-20 w-20 rounded-3xl bg-muted flex items-center justify-center group-hover:scale-110 transition-transform">
                    {icon}
                </div>
                <CardTitle className="text-3xl font-black uppercase italic tracking-tighter">{title}</CardTitle>
            </CardHeader>
            <CardContent className="p-8 pt-0">
                <p className="text-sm text-muted-foreground leading-relaxed font-medium">{desc}</p>
                <div className="mt-6 flex items-center text-primary font-black uppercase tracking-widest text-xs">
                    Start Match <ArrowRight className="ml-2 h-4 w-4" />
                </div>
            </CardContent>
        </Card>
    );
}

function InstructionsModal() {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full bg-muted/50 h-10 w-10"><HelpCircle className="h-5 w-5" /></Button>
            </DialogTrigger>
            <DialogContent className="rounded-[2.5rem] max-w-lg border-none shadow-2xl p-0 overflow-hidden">
                <div className="bg-primary p-6 text-white text-center">
                    <Grid3X3 className="h-10 w-10 mx-auto mb-2" />
                    <h2 className="text-3xl font-black italic uppercase tracking-tighter">How to Play</h2>
                </div>
                <div className="p-8 space-y-8">
                    <p className="text-sm text-muted-foreground leading-relaxed font-medium">
                        Capture opponent pieces by jumping over them diagonally. Reach the opposite end to become a King.
                    </p>
                    
                    <div className="grid grid-cols-1 gap-6">
                        <VisualInstruction icon="🏃" title="Normal Move" desc="Diagonal forward, one square at a time." />
                        <VisualInstruction icon="⚔️" title="Mandatory Jump" desc="If you can capture a piece, you MUST jump!" />
                        <VisualInstruction icon="👑" title="King Promotion" desc="Kings can move and jump backwards." />
                    </div>

                    <div className="bg-green-50 p-4 rounded-2xl border border-green-100 flex items-start gap-3">
                        <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                        <p className="text-xs font-bold text-green-900 italic">Victory: Capture all opponent pieces or block them so they have no legal moves left.</p>
                    </div>
                </div>
                <DialogFooter className="p-6 pt-0">
                    <Button className="w-full rounded-xl uppercase font-black tracking-tighter" onClick={() => {}}>Got It</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function VisualInstruction({ icon, title, desc }: any) {
    return (
        <div className="flex items-center gap-4 group">
            <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center text-xl group-hover:scale-110 transition-transform">{icon}</div>
            <div>
                <p className="text-sm font-black uppercase tracking-tight italic">{title}</p>
                <p className="text-[11px] text-muted-foreground">{desc}</p>
            </div>
        </div>
    );
}
