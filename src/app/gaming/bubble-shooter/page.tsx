"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Zap, Trophy, RefreshCcw, Loader2, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { audioManager } from '@/lib/audio-manager';
import { GRID_CONFIG, COLORS, type Bubble, gridToPixel, findCluster, calculateBounce } from '@/lib/bubble-shooter-logic';

export default function BubbleShooterPage() {
    const router = useRouter();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [score, setScore] = useState(0);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => setIsLoading(false), 1200);
        audioManager.playBGM('retro');
        return () => {
            clearTimeout(timer);
            audioManager.stopBGM();
        };
    }, []);

    if (isLoading) {
        return (
            <div className="fixed inset-0 z-[2000] bg-slate-950 flex flex-col items-center justify-center gap-6">
                <Zap className="h-12 w-12 text-cyan-400 animate-pulse" />
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-cyan-400/40">Calibrating Trajectory Node</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 flex flex-col p-4 pb-24 overflow-hidden relative">
            <header className="flex items-center justify-between py-6 max-w-xl mx-auto w-full relative z-10">
                <Button variant="ghost" onClick={() => router.push('/gaming')} className="text-white hover:bg-white/10 rounded-full h-10 px-4">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Exit
                </Button>
                <div className="text-center">
                    <h2 className="text-2xl font-black italic uppercase tracking-tighter text-cyan-400">BUBBLE POP</h2>
                    <p className="text-[9px] font-black text-white/40 uppercase tracking-widest mt-1">Arcade Node</p>
                </div>
                <div className="bg-black/40 px-4 py-2 rounded-full border border-white/10 text-white font-mono font-black text-xl shadow-2xl">
                    {score.toString().padStart(5, '0')}
                </div>
            </header>

            <main className="flex-1 flex items-center justify-center relative z-10">
                <div className="relative aspect-[3/4] w-full max-w-[400px] bg-slate-900/40 rounded-[2.5rem] border-4 border-slate-800 shadow-2xl backdrop-blur-md overflow-hidden">
                    <div className="absolute inset-0 flex items-center justify-center opacity-10">
                         <Zap className="h-48 w-48 text-cyan-400 rotate-12" />
                    </div>
                    <canvas ref={canvasRef} className="w-full h-full" />
                </div>
            </main>

            <footer className="fixed bottom-24 left-0 right-0 flex justify-center p-6 z-20">
                <div className="flex gap-4">
                    <Button variant="outline" size="icon" className="rounded-full bg-white/5 text-white border-white/10" onClick={() => window.location.reload()}>
                        <RefreshCcw className="h-5 w-5" />
                    </Button>
                    <Button variant="outline" size="icon" className="rounded-full bg-white/5 text-white border-white/10">
                        <HelpCircle className="h-5 w-5" />
                    </Button>
                </div>
            </footer>
        </div>
    );
}
