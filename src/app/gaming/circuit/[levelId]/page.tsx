'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Loader2, ArrowLeft, Zap, Timer, RotateCcw, AlertTriangle, ChevronRight, Trophy, Sparkles, HelpCircle, Bot } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Grid, Tile, generateLevel, checkConnectivity, isLevelComplete, TileType } from '@/lib/circuit-game-logic';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { audioManager, type GameSettings } from '@/lib/audio-manager';
import { getNatureBg } from '@/lib/sensory-utils';
import Link from 'next/link';

export default function CircuitLevelPage({ params }: { params: Promise<{ levelId: string }> }) {
    const { levelId: levelIdStr } = React.use(params);
    const levelId = parseInt(levelIdStr);
    const { user, firestore, isUserLoading } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();
    const [gameSettings] = useLocalStorage<GameSettings>('gameSettings', {} as any);

    const [grid, setGrid] = useState<Grid | null>(null);
    const [timeLeft, setTimeLeft] = useState(60 + levelId * 5);
    const [moves, setMoves] = useState(0);
    const [isComplete, setIsComplete] = useState(false);
    const [points, setPoints] = useState(0);
    const [hintsRemaining, setHintsRemaining] = useState(3);
    const [highlightedTile, setHighlightedTile] = useState<{r: number, c: number} | null>(null);
    const [totalXP, setTotalXP] = useLocalStorage<number>('tictactoe-xp', 0);

    const statsRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return doc(firestore, 'users', user.uid, 'gameStats', 'circuit');
    }, [user, firestore]);

    const { data: stats } = useDoc<any>(statsRef);

    useEffect(() => {
        const initialGrid = generateLevel(levelId);
        setGrid(checkConnectivity(initialGrid));
        setHintsRemaining(3);
        setHighlightedTile(null);
        audioManager.playBGM();
        return () => audioManager.stopBGM();
    }, [levelId]);

    useEffect(() => {
        if (isComplete || timeLeft <= 0) return;
        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev === 1) {
                    audioManager.vibrate(150);
                    audioManager.playSFX('error');
                }
                return Math.max(0, prev - 1);
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [timeLeft, isComplete]);

    const handleRotate = (r: number, c: number) => {
        if (!user || isUserLoading) return;
        if (!grid || isComplete || timeLeft <= 0) return;
        if (grid[r][c].isFixed) {
            audioManager.vibrate([30, 20, 30]);
            audioManager.playSFX('error');
            return;
        }

        const newGrid = grid.map((row, ri) => 
            row.map((tile, ci) => {
                if (ri === r && ci === c) {
                    return { ...tile, rotation: (tile.rotation + 1) % 4 };
                }
                return tile;
            })
        );

        const updatedGrid = checkConnectivity(newGrid);
        
        // Sensory feedback
        if (updatedGrid[r][c].isPowered && !grid[r][c].isPowered) {
            audioManager.vibrate(80);
            audioManager.playSFX('match');
        } else {
            audioManager.vibrate(30);
            audioManager.playSFX('click');
        }

        setGrid(updatedGrid);
        setMoves(prev => prev + 1);
        if (highlightedTile?.r === r && highlightedTile?.c === c) setHighlightedTile(null);

        if (isLevelComplete(updatedGrid)) {
            setIsComplete(true);
            audioManager.vibrate([100, 50, 100, 50, 100]);
            audioManager.playSFX('victory');
            handleLevelSuccess();
        }
    };

    const handleLevelSuccess = async () => {
        const finalPoints = Math.max(10, (levelId * 100) + (timeLeft * 2) - moves);
        setPoints(finalPoints);
        setTotalXP(prev => prev + finalPoints);

        if (user && firestore) {
            const nextMaxLevel = Math.max(stats?.maxLevel || 1, levelId + 1);
            const totalPoints = (stats?.totalPoints || 0) + finalPoints;
            
            await setDoc(doc(firestore, 'users', user.uid, 'gameStats', 'circuit'), {
                maxLevel: nextMaxLevel,
                totalPoints: totalPoints,
                lastUpdated: serverTimestamp()
            }, { merge: true });
        }
    };

    const handleUseHint = () => {
        if (!grid || hintsRemaining <= 0 || isComplete) return;
        if (totalXP < 10) {
            toast({ variant: 'destructive', title: "Not enough XP", description: "You need 10 XP to use a hint." });
            audioManager.vibrate([40, 30, 40]);
            audioManager.playSFX('error');
            return;
        }

        const candidates: {r: number, c: number}[] = [];
        grid.forEach((row, r) => row.forEach((tile, c) => {
            if (!tile.isFixed && tile.rotation !== tile.goalRotation) {
                candidates.push({ r, c });
            }
        }));

        if (candidates.length === 0) {
            toast({ title: "Grid Optimal", description: "Your current connections look good!" });
            return;
        }

        const picked = candidates[Math.floor(Math.random() * candidates.length)];
        setHighlightedTile(picked);
        setHintsRemaining(prev => prev - 1);
        setTotalXP(prev => prev - 10);
        audioManager.vibrate(60);
        audioManager.playSFX('click');

        toast({ title: "Hint Activated", description: "An incorrectly rotated tile is glowing yellow." });

        setTimeout(() => {
            setHighlightedTile(null);
        }, 2000);
    };

    if (isUserLoading || !grid) {
        return (
            <div className="h-screen flex flex-col items-center justify-center bg-slate-950 gap-4">
                <Loader2 className="animate-spin text-primary h-10 w-10" />
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary/40">Analyzing Terminals</p>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="h-screen flex items-center justify-center bg-slate-950 p-6">
                <Card className="max-w-sm w-full bg-slate-900 border-primary/20 p-10 text-center space-y-6 rounded-[2.5rem] shadow-2xl">
                    <div className="h-20 w-20 bg-primary/10 rounded-[2rem] flex items-center justify-center mx-auto text-primary">
                        <Bot className="h-10 w-10" />
                    </div>
                    <div className="space-y-2">
                        <h2 className="text-3xl font-black italic uppercase tracking-tighter text-white">Power System Locked</h2>
                        <p className="text-xs font-bold text-muted-foreground uppercase leading-relaxed">Please sign in to restore the grid and earn engineering XP.</p>
                    </div>
                    <Button className="w-full h-14 rounded-xl font-black uppercase italic tracking-widest shadow-xl bg-primary text-white" asChild>
                        <Link href="/login">Authenticate Session</Link>
                    </Button>
                </Card>
            </div>
        );
    }

    return (
        <div 
            className={cn(
                "min-h-screen transition-all duration-1000 flex flex-col p-4 pb-24 overflow-hidden relative bg-cover bg-center",
                isComplete ? "bg-indigo-950" : "bg-slate-950"
            )}
            style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.8), rgba(0,0,0,0.8)), url(${getNatureBg(levelId)})` }}
        >
            <header className="max-w-xl mx-auto w-full flex items-center justify-between py-6 relative z-10">
                <Button variant="ghost" onClick={() => router.push('/gaming/circuit')} className="text-white hover:bg-white/10 rounded-full h-10 px-4">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Quit
                </Button>
                <div className="text-center">
                    <h2 className={cn(
                        "text-2xl font-black italic uppercase tracking-tighter transition-colors",
                        isComplete ? "text-purple-400" : "text-primary"
                    )}>
                        LEVEL {levelId}
                    </h2>
                    <div className="bg-primary/10 px-2 py-0.5 rounded text-[8px] font-black text-primary border border-primary/20 uppercase tracking-widest mt-1 backdrop-blur-md">
                        XP: {totalXP.toLocaleString()}
                    </div>
                </div>
                <div className={cn(
                    "flex items-center gap-2 font-mono text-xl font-black px-4 py-1 rounded-full bg-slate-900/80 backdrop-blur border border-white/10 shadow-xl",
                    timeLeft < 10 ? "text-red-500 animate-pulse" : "text-yellow-400"
                )}>
                    <Timer className="h-5 w-5" />
                    {timeLeft}s
                </div>
            </header>

            <main className="flex-1 flex flex-col items-center justify-center gap-8 relative z-10">
                <div 
                    className={cn(
                        "grid gap-1.5 p-4 rounded-3xl border-4 transition-all duration-500 shadow-2xl backdrop-blur-md",
                        isComplete ? "bg-purple-900/40 border-purple-500/50 shadow-purple-500/20" : "bg-slate-900/40 border-slate-800 shadow-black"
                    )}
                    style={{ 
                        gridTemplateColumns: `repeat(${grid[0].length}, minmax(0, 1fr))`,
                        width: 'min(90vw, 450px)'
                    }}
                >
                    {grid.map((row, r) => row.map((tile, c) => (
                        <TileComponent 
                            key={`${r}-${c}`} 
                            tile={tile} 
                            isHighlighted={highlightedTile?.r === r && highlightedTile?.c === c}
                            onClick={() => handleRotate(r, c)} 
                        />
                    )))}
                </div>

                <div className="flex gap-4">
                    <div className="text-center px-8 py-3 bg-slate-900/60 backdrop-blur-md rounded-2xl border border-white/10 shadow-lg">
                        <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mb-1">Rotations</p>
                        <p className="text-3xl font-black text-white">{moves}</p>
                    </div>
                    <Button 
                        disabled={hintsRemaining <= 0 || isComplete}
                        variant="outline" 
                        className={cn(
                            "flex-col h-auto py-2 px-6 rounded-2xl border-2 transition-all backdrop-blur-md",
                            hintsRemaining > 0 ? "border-yellow-500/50 text-yellow-500 hover:bg-yellow-500/10" : "opacity-30"
                        )}
                        onClick={handleUseHint}
                    >
                        <HelpCircle className="h-5 w-5 mb-1" />
                        <span className="text-[10px] font-black uppercase tracking-tighter">Hint ({hintsRemaining})</span>
                        <span className="text-[8px] font-bold opacity-70">10 XP</span>
                    </Button>
                </div>
            </main>

            {isComplete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-6 animate-in fade-in duration-500 bg-black/40 backdrop-blur-md">
                    <Card className="max-w-sm w-full bg-slate-900 border-purple-500/50 p-8 text-center space-y-8 shadow-[0_0_80px_rgba(168,85,247,0.4)] animate-in zoom-in-110">
                        <Trophy className="h-28 w-28 text-yellow-400 mx-auto animate-bounce" />
                        <h2 className="text-5xl font-black italic uppercase tracking-tighter text-white">ENERGIZED</h2>
                        <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                            <p className="text-muted-foreground font-black text-[10px] uppercase mb-1">Efficiency Score</p>
                            <p className="text-5xl font-black text-white">{points}</p>
                        </div>
                        <div className="grid gap-3">
                            {levelId < 20 ? (
                                <Button size="lg" className="w-full h-16 text-xl rounded-full gap-3 bg-purple-600 hover:bg-purple-500 shadow-xl" onClick={() => router.push(`/gaming/circuit/${levelId + 1}`)}>
                                    Next Circuit <ChevronRight className="h-6 w-6" />
                                </Button>
                            ) : (
                                <Button size="lg" className="w-full h-16 text-xl rounded-full gap-3 bg-primary hover:bg-primary/90 shadow-xl" onClick={() => router.push(`/gaming`)}>
                                    Back to Hub <Trophy className="h-6 w-6" />
                                </Button>
                            )}
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
}

function TileComponent({ tile, isHighlighted, onClick }: { tile: Tile, isHighlighted: boolean, onClick: () => void }) {
    return (
        <button 
            onClick={onClick}
            className={cn(
                "aspect-square rounded-2xl flex items-center justify-center transition-all duration-300 relative group overflow-hidden border-2",
                tile.isPowered 
                    ? "bg-primary/20 border-primary/40 shadow-[inset_0_0_20px_rgba(var(--primary),0.2)]" 
                    : "bg-slate-800/40 border-white/5 hover:bg-white/10",
                tile.isFixed && "cursor-default border-yellow-500/30",
                isHighlighted && "ring-4 ring-yellow-400 ring-inset shadow-[0_0_20px_rgba(234,179,8,0.6)]"
            )}
        >
            <div 
                className="w-full h-full p-2.5 transition-transform duration-300 ease-out"
                style={{ transform: `rotate(${tile.rotation * 90}deg)` }}
            >
                <TileIcon type={tile.type} isPowered={tile.isPowered || false} />
            </div>
        </button>
    );
}

function TileIcon({ type, isPowered }: { type: TileType, isPowered: boolean }) {
    const color = isPowered ? "stroke-primary" : "stroke-slate-600";
    const strokeWidth = 14;

    switch (type) {
        case 'straight':
            return (
                <svg viewBox="0 0 100 100" className="w-full h-full fill-none">
                    <line x1="50" y1="0" x2="50" y2="100" className={color} strokeWidth={strokeWidth} strokeLinecap="round" />
                </svg>
            );
        case 'bend':
            return (
                <svg viewBox="0 0 100 100" className="w-full h-full fill-none">
                    <path d="M 50 100 L 50 50 L 100 50" className={color} strokeWidth={strokeWidth} strokeLinejoin="round" strokeLinecap="round" />
                </svg>
            );
        case 't-junction':
            return (
                <svg viewBox="0 0 100 100" className="w-full h-full fill-none">
                    <path d="M 50 0 L 50 100 M 50 50 L 100 50" className={color} strokeWidth={strokeWidth} strokeLinecap="round" />
                </svg>
            );
        case 'cross':
            return (
                <svg viewBox="0 0 100 100" className="w-full h-full fill-none">
                    <path d="M 50 0 L 50 100 M 0 50 L 100 50" className={color} strokeWidth={strokeWidth} strokeLinecap="round" />
                </svg>
            );
        case 'source':
            return (
                <svg viewBox="0 0 100 100" className="w-full h-full fill-none">
                    <rect x="15" y="20" width="45" height="60" className="fill-primary/20 stroke-primary" strokeWidth="2" rx="6" />
                    <circle cx="37" cy="50" r="10" className="fill-primary animate-pulse" />
                    <line x1="60" y1="50" x2="100" y2="50" className="stroke-primary" strokeWidth={strokeWidth} strokeLinecap="round" />
                </svg>
            );
        case 'sink':
            return (
                <svg viewBox="0 0 100 100" className="w-full h-full fill-none">
                    <circle cx="65" cy="50" r="22" className={cn(isPowered ? "fill-primary/30 stroke-primary" : "stroke-slate-700")} strokeWidth="4" />
                    <line x1="0" y1="50" x2="43" y2="50" className={color} strokeWidth={strokeWidth} strokeLinecap="round" />
                </svg>
            );
        default:
            return null;
    }
}
