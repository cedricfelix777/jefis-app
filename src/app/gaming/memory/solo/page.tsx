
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
import { getGridSize, getFlashSpeed, generateNextTile, GRID_COLORS } from '@/lib/memory-game-logic';

export default function MemorySoloPage() {
    const { user, firestore } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();

    const [round, setRound] = useState(1);
    const [sequence, setSequence] = useState<number[]>([]);
    const [playerIndex, setPlayerIndex] = useState(0);
    const [status, setStatus] = useState<'idle' | 'showing' | 'playing' | 'gameOver' | 'success'>('idle');
    const [activeTile, setActiveTile] = useState<number | null>(null);
    const [highScore, setHighScore] = useState(0);
    const isComponentMounted = useRef(true);

    const gridSize = getGridSize(round);
    const totalTiles = gridSize * gridSize;

    // Load High Score
    useEffect(() => {
        const loadStats = async () => {
            if (!user || !firestore) return;
            const snap = await getDoc(doc(firestore, 'users', user.uid, 'gameStats', 'memory'));
            if (snap.exists()) setHighScore(snap.data().highScore || 0);
        };
        loadStats();
        return () => { isComponentMounted.current = false; };
    }, [user, firestore]);

    const startGame = useCallback(() => {
        const firstTile = generateNextTile(getGridSize(1));
        setRound(1);
        setSequence([firstTile]);
        setPlayerIndex(0);
        setStatus('showing');
    }, []);

    // Playback Logic
    useEffect(() => {
        if (status === 'showing') {
            let i = 0;
            const speed = getFlashSpeed(round);
            
            const interval = setInterval(() => {
                if (!isComponentMounted.current) return;
                
                if (i < sequence.length) {
                    setActiveTile(sequence[i]);
                    // Clear after a short delay
                    setTimeout(() => {
                        if (isComponentMounted.current) setActiveTile(null);
                    }, speed * 0.7);
                    i++;
                } else {
                    clearInterval(interval);
                    setStatus('playing');
                }
            }, speed);
            
            return () => clearInterval(interval);
        }
    }, [status, sequence, round]);

    const handleTileClick = (index: number) => {
        if (status !== 'playing' || activeTile !== null) return;

        // Feedback
        setActiveTile(index);
        setTimeout(() => setActiveTile(null), 150);

        if (index === sequence[playerIndex]) {
            // Correct
            if (playerIndex === sequence.length - 1) {
                // Round Complete
                setStatus('success');
                setTimeout(() => nextRound(), 800);
            } else {
                setPlayerIndex(prev => prev + 1);
            }
        } else {
            // Mistake
            handleGameOver();
        }
    };

    const nextRound = () => {
        const nextR = round + 1;
        const newTile = generateNextTile(getGridSize(nextR));
        setRound(nextR);
        setSequence(prev => [...prev, newTile]);
        setPlayerIndex(0);
        setStatus('showing');
    };

    const handleGameOver = async () => {
        setStatus('gameOver');
        const finalScore = round;
        
        if (user && firestore) {
            const newHighScore = Math.max(highScore, finalScore);
            setHighScore(newHighScore);
            
            const statsRef = doc(firestore, 'users', user.uid, 'gameStats', 'memory');
            await setDoc(statsRef, {
                highScore: newHighScore,
                totalGames: (highScore ? 1 : 1), // Simplified
                lastPlayed: serverTimestamp()
            }, { merge: true });

            // Leaderboard update
            if (finalScore > 5) { // Only log meaningful scores
                const leadRef = doc(firestore, 'leaderboards', 'memory', 'global', user.uid);
                await setDoc(leadRef, {
                    displayName: user.displayName || 'Anonymous',
                    score: finalScore,
                    timestamp: serverTimestamp()
                });
            }
        }
    };

    return (
        <div className={cn(
            "min-h-screen transition-colors duration-700 flex flex-col p-4 pb-24 overflow-hidden relative",
            status === 'gameOver' ? "bg-red-950/20" : "bg-background"
        )}>
            <header className="max-w-xl mx-auto w-full flex items-center justify-between py-6 relative z-10">
                <Button variant="ghost" onClick={() => router.push('/gaming/memory')} className="hover:bg-muted">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Quit
                </Button>
                <div className="text-center">
                    <h2 className="text-2xl font-black italic uppercase tracking-tighter text-pink-500">
                        ROUND {round}
                    </h2>
                    <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">
                        {status === 'showing' ? "Watch Carefully" : "Your Turn"}
                    </p>
                </div>
                <div className="flex flex-col items-end">
                    <span className="text-[10px] font-black uppercase text-muted-foreground">High Score</span>
                    <span className="font-mono font-black text-xl text-primary">{highScore}</span>
                </div>
            </header>

            <main className="flex-1 flex flex-col items-center justify-center gap-8 relative z-10">
                {status === 'idle' ? (
                    <div className="text-center space-y-6">
                        <div className="relative inline-block">
                             <Brain className="h-24 w-24 text-pink-500 opacity-20" />
                             <Sparkles className="absolute -top-2 -right-2 h-8 w-8 text-yellow-400 animate-pulse" />
                        </div>
                        <h2 className="text-4xl font-black italic uppercase tracking-tighter">Ready?</h2>
                        <p className="text-muted-foreground max-w-xs mx-auto">Follow the pattern as it grows. Speed increases every few rounds!</p>
                        <Button size="lg" className="h-16 px-12 rounded-full text-xl bg-pink-500 hover:bg-pink-600 shadow-xl shadow-pink-500/20" onClick={startGame}>
                            Start Marathon
                        </Button>
                    </div>
                ) : (
                    <div 
                        className={cn(
                            "grid gap-3 p-4 rounded-3xl border-4 transition-all duration-300 shadow-2xl",
                            status === 'showing' ? "bg-muted/50 border-muted" : "bg-card border-primary/20",
                            status === 'gameOver' && "animate-shake border-red-500"
                        )}
                        style={{ 
                            gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
                            width: 'min(90vw, 400px)',
                            aspectRatio: '1/1'
                        }}
                    >
                        {Array.from({ length: totalTiles }).map((_, i) => (
                            <button
                                key={i}
                                onClick={() => handleTileClick(i)}
                                className={cn(
                                    "rounded-2xl transition-all duration-150 relative overflow-hidden",
                                    activeTile === i 
                                        ? cn(GRID_COLORS[i % GRID_COLORS.length], "scale-95 shadow-[0_0_30px_rgba(255,255,255,0.4)] brightness-125") 
                                        : "bg-muted hover:bg-muted/80"
                                )}
                            />
                        ))}
                    </div>
                )}
            </main>

            {status === 'gameOver' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-6 animate-in fade-in duration-500">
                    <Card className="max-w-sm w-full bg-background p-10 text-center space-y-8 rounded-3xl border-4 border-red-500/20 shadow-2xl scale-110">
                        <div>
                             <AlertTriangle className="h-20 w-20 text-red-500 mx-auto mb-4" />
                             <h2 className="text-5xl font-black italic uppercase tracking-tighter text-red-500">MISTAKE!</h2>
                             <p className="text-muted-foreground font-bold mt-2">You reached Round {round}</p>
                        </div>
                        
                        <div className="bg-muted p-4 rounded-2xl border">
                            <p className="text-xs font-black uppercase text-muted-foreground mb-1">Session Summary</p>
                            <div className="flex justify-between items-center">
                                <span className="text-sm font-bold">Sequence Length</span>
                                <span className="text-xl font-black">{sequence.length}</span>
                            </div>
                        </div>

                        <div className="grid gap-3">
                            <Button size="lg" className="w-full h-16 text-xl rounded-full gap-3 bg-primary" onClick={startGame}>
                                <RefreshCcw className="h-6 w-6" /> Try Again
                            </Button>
                            <Button variant="ghost" className="w-full text-muted-foreground font-bold" onClick={() => router.push('/gaming/memory')}>
                                Exit to Hub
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
