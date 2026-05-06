'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { doc, serverTimestamp, setDoc, getDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Loader2, ArrowLeft, Brain, Trophy, RefreshCcw, Sparkles, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { getGridSize, getFlashSpeed, generateNextTile, GRID_COLORS, playTileSound } from '@/lib/memory-game-logic';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { DEFAULT_SETTINGS, type GameSettings, vibrate, playSound, getNatureBg } from '@/lib/sensory-utils';

export default function MemorySoloPage() {
    const { user, firestore } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();
    const [gameSettings] = useLocalStorage<GameSettings>('gameSettings', DEFAULT_SETTINGS);

    const [round, setRound] = useState(1);
    const [sequence, setSequence] = useState<number[]>([]);
    const [playerIndex, setPlayerIndex] = useState(0);
    const [status, setStatus] = useState<'idle' | 'showing' | 'playing' | 'gameOver' | 'success'>('idle');
    const [activeTile, setActiveTile] = useState<number | null>(null);
    const [personalBest, setPersonalBest] = useState(0);
    const [newPB, setNewPB] = useState(false);
    const isComponentMounted = useRef(true);

    useEffect(() => {
        const loadPB = async () => {
            if (!user || !firestore) return;
            const snap = await getDoc(doc(firestore, 'users', user.uid, 'gameProgress', 'patternRecall'));
            if (snap.exists()) setPersonalBest(snap.data().personalBest || 0);
        };
        loadPB();
        return () => { isComponentMounted.current = false; };
    }, [user, firestore]);

    const startGame = useCallback(() => {
        const gridSize = getGridSize(1);
        const firstTile = generateNextTile(gridSize);
        setRound(1);
        setSequence([firstTile]);
        setPlayerIndex(0);
        setNewPB(false);
        setStatus('showing');
        playSound('click', gameSettings);
    }, [gameSettings]);

    useEffect(() => {
        if (status === 'showing') {
            let i = 0;
            const speed = getFlashSpeed(round);
            const gridSize = getGridSize(round);
            
            const timer = setInterval(() => {
                if (!isComponentMounted.current) return;
                
                if (i < sequence.length) {
                    const tileIdx = sequence[i];
                    setActiveTile(tileIdx);
                    if (round > 10) playTileSound(tileIdx, gridSize);
                    vibrate(30, gameSettings);
                    
                    setTimeout(() => {
                        if (isComponentMounted.current) setActiveTile(null);
                    }, speed * 0.6);
                    i++;
                } else {
                    clearInterval(timer);
                    setStatus('playing');
                }
            }, speed);
            
            return () => clearInterval(timer);
        }
    }, [status, sequence, round, gameSettings]);

    const handleTileClick = (index: number) => {
        if (status !== 'playing' || activeTile !== null) return;

        const gridSize = getGridSize(round);
        setActiveTile(index);
        if (round > 10) playTileSound(index, gridSize);
        setTimeout(() => setActiveTile(null), 150);

        if (index === sequence[playerIndex]) {
            vibrate(30, gameSettings);
            if (playerIndex === sequence.length - 1) {
                setStatus('success');
                vibrate(150, gameSettings);
                playSound('match', gameSettings);
                setTimeout(() => {
                    const nextR = round + 1;
                    setRound(nextR);
                    setSequence(prev => [...prev, generateNextTile(getGridSize(nextR))]);
                    setPlayerIndex(0);
                    setStatus('showing');
                }, 800);
            } else {
                setPlayerIndex(prev => prev + 1);
            }
        } else {
            handleGameOver();
        }
    };

    const handleGameOver = async () => {
        setStatus('gameOver');
        vibrate([30, 20, 30], gameSettings);
        playSound('error', gameSettings);
        const score = round;
        
        if (user && firestore) {
            if (score > personalBest) {
                setPersonalBest(score);
                setNewPB(true);
                vibrate([100, 50, 100], gameSettings);
                playSound('victory', gameSettings);
                await setDoc(doc(firestore, 'users', user.uid, 'gameProgress', 'patternRecall'), {
                    personalBest: score,
                    lastPlayed: serverTimestamp()
                }, { merge: true });

                await setDoc(doc(firestore, 'leaderboards', 'patternRecall', 'scores', user.uid), {
                    userId: user.uid,
                    displayName: user.displayName || 'Anonymous',
                    score: score,
                    timestamp: serverTimestamp()
                });
            }
        }
    };

    const gridSize = getGridSize(round);

    return (
        <div 
            className={cn(
                "min-h-screen transition-colors duration-700 flex flex-col p-4 pb-24 overflow-hidden relative bg-cover bg-center",
                status === 'gameOver' ? "bg-red-950/40" : "bg-background"
            )}
            style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.7)), url(${getNatureBg(round)})` }}
        >
            <header className="max-w-xl mx-auto w-full flex items-center justify-between py-6 relative z-10">
                <Button variant="ghost" onClick={() => router.push('/gaming/memory')} className="text-white hover:bg-white/10 rounded-full h-10 px-4">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Quit
                </Button>
                <div className="text-center">
                    <h2 className="text-2xl font-black italic uppercase tracking-tighter text-pink-500">
                        ROUND {round}
                    </h2>
                    <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-black">
                        {status === 'showing' ? "Watch sequence" : (status === 'playing' ? "Your turn" : "Grid Offline")}
                    </p>
                </div>
                <div className="flex flex-col items-end">
                    <span className="text-[10px] font-black uppercase text-muted-foreground opacity-60">PB</span>
                    <span className="font-mono font-black text-xl text-primary">{personalBest}</span>
                </div>
            </header>

            <main className="flex-1 flex flex-col items-center justify-center gap-8 relative z-10">
                {status === 'idle' ? (
                    <div className="text-center space-y-6 animate-in zoom-in duration-500">
                        <div className="relative inline-block">
                             <Brain className="h-24 w-24 text-pink-500 opacity-20" />
                             <Sparkles className="absolute -top-2 -right-2 h-8 w-8 text-yellow-400 animate-pulse" />
                        </div>
                        <h2 className="text-4xl font-black italic uppercase tracking-tighter text-white">Enter Marathon</h2>
                        <p className="text-muted-foreground max-w-xs mx-auto font-medium">Follow the sequence. Speed increases and grid expands as you progress!</p>
                        <Button size="lg" className="h-16 px-12 rounded-full text-xl bg-pink-500 hover:bg-pink-600 shadow-xl shadow-pink-500/20 font-black italic uppercase tracking-tighter" onClick={startGame}>
                            Start Training
                        </Button>
                    </div>
                ) : (
                    <div 
                        className={cn(
                            "grid gap-3 p-4 rounded-3xl border-4 transition-all duration-300 shadow-2xl bg-black/40 backdrop-blur-md",
                            status === 'showing' ? "border-muted/20" : "border-pink-500/20",
                            status === 'gameOver' && "animate-shake border-red-500"
                        )}
                        style={{ 
                            gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
                            width: 'min(90vw, 400px)',
                            aspectRatio: '1/1'
                        }}
                    >
                        {Array.from({ length: gridSize * gridSize }).map((_, i) => (
                            <button
                                key={i}
                                onClick={() => handleTileClick(i)}
                                disabled={status !== 'playing' || activeTile !== null}
                                className={cn(
                                    "rounded-2xl transition-all duration-150 relative overflow-hidden",
                                    activeTile === i 
                                        ? cn(GRID_COLORS[i % GRID_COLORS.length], "scale-95 shadow-[0_0_40px_rgba(255,255,255,0.6)] brightness-125 z-10") 
                                        : "bg-white/10 hover:bg-white/20"
                                )}
                            />
                        ))}
                    </div>
                )}
            </main>

            {status === 'gameOver' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-6 animate-in fade-in duration-500">
                    <Card className="max-w-sm w-full bg-background p-10 text-center space-y-8 rounded-3xl border-4 border-red-500/20 shadow-2xl scale-110">
                        {newPB && (
                            <div className="bg-yellow-400 text-yellow-950 font-black italic uppercase text-xs py-1.5 px-4 rounded-full w-fit mx-auto animate-bounce tracking-widest shadow-lg">
                                New Personal Best! 🎉
                            </div>
                        )}
                        <div>
                             <AlertTriangle className="h-20 w-20 text-red-500 mx-auto mb-4" />
                             <h2 className="text-5xl font-black italic uppercase tracking-tighter text-red-500 leading-none">MISTAKE!</h2>
                             <p className="text-muted-foreground font-bold mt-4 uppercase tracking-widest text-sm">Failed on Round {round}</p>
                        </div>
                        
                        <div className="grid gap-3">
                            <Button size="lg" className="w-full h-16 text-xl rounded-full gap-3 bg-primary font-black italic uppercase tracking-tighter" onClick={startGame}>
                                <RefreshCcw className="h-6 w-6" /> Try Again
                            </Button>
                            <Button variant="ghost" className="w-full text-muted-foreground font-black uppercase italic tracking-tighter" onClick={() => router.push('/gaming/memory')}>
                                Exit to Lobby
                            </Button>
                        </div>
                    </Card>
                </div>
            )}
            
            <style jsx global>{`
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    25% { transform: translateX(-8px); }
                    75% { transform: translateX(8px); }
                }
                .animate-shake {
                    animation: shake 0.1s linear infinite;
                }
            `}</style>
        </div>
    );
}
