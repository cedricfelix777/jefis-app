'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Loader2, ArrowLeft, Zap, Timer, RotateCcw, AlertTriangle, ChevronRight, Trophy, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Grid, Tile, generateLevel, checkConnectivity, isLevelComplete, TileType } from '@/lib/circuit-game-logic';

export default function CircuitLevelPage({ params }: { params: Promise<{ levelId: string }> }) {
    const { levelId: levelIdStr } = React.use(params);
    const levelId = parseInt(levelIdStr);
    const { user, firestore } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();

    const [grid, setGrid] = useState<Grid | null>(null);
    const [timeLeft, setTimeLeft] = useState(60 + levelId * 5);
    const [moves, setMoves] = useState(0);
    const [isComplete, setIsComplete] = useState(false);
    const [points, setPoints] = useState(0);

    const statsRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return doc(firestore, 'users', user.uid, 'gameStats', 'circuit');
    }, [user, firestore]);

    const { data: stats } = useDoc<any>(statsRef);

    useEffect(() => {
        const initialGrid = generateLevel(levelId);
        setGrid(checkConnectivity(initialGrid));
    }, [levelId]);

    useEffect(() => {
        if (isComplete || timeLeft <= 0) return;
        const timer = setInterval(() => {
            setTimeLeft(prev => Math.max(0, prev - 1));
        }, 1000);
        return () => clearInterval(timer);
    }, [timeLeft, isComplete]);

    const handleRotate = (r: number, c: number) => {
        if (!grid || isComplete || timeLeft <= 0) return;
        if (grid[r][c].isFixed) return;

        const newGrid = grid.map((row, ri) => 
            row.map((tile, ci) => {
                if (ri === r && ci === c) {
                    return { ...tile, rotation: (tile.rotation + 1) % 4 };
                }
                return tile;
            })
        );

        const updatedGrid = checkConnectivity(newGrid);
        setGrid(updatedGrid);
        setMoves(prev => prev + 1);

        if (isLevelComplete(updatedGrid)) {
            setIsComplete(true);
            handleLevelSuccess();
        }
    };

    const handleLevelSuccess = async () => {
        const finalPoints = Math.max(10, (levelId * 100) + (timeLeft * 2) - moves);
        setPoints(finalPoints);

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

    if (!grid) return <div className="h-screen flex items-center justify-center bg-slate-950"><Loader2 className="animate-spin text-primary" /></div>;

    return (
        <div className={cn(
            "min-h-screen transition-all duration-1000 flex flex-col p-4 pb-24 overflow-hidden relative",
            isComplete ? "bg-indigo-950" : "bg-slate-950"
        )}>
            {/* SPRINKLING LIGHTNING BACKGROUND EFFECT */}
            {isComplete && (
                <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(168,85,247,0.2)_0%,_transparent_70%)] animate-pulse" />
                    {[...Array(12)].map((_, i) => (
                        <div 
                            key={i}
                            className="absolute bg-purple-500/40 w-[2px] h-20 blur-[1px] animate-lightning-strike"
                            style={{
                                left: `${Math.random() * 100}%`,
                                top: `${Math.random() * 100}%`,
                                transform: `rotate(${Math.random() * 360}deg)`,
                                animationDelay: `${Math.random() * 2}s`,
                                animationDuration: `${0.2 + Math.random() * 0.5}s`
                            }}
                        />
                    ))}
                </div>
            )}

            <header className="max-w-xl mx-auto w-full flex items-center justify-between py-6 relative z-10">
                <Button variant="ghost" onClick={() => router.push('/gaming/circuit')} className="text-white hover:bg-white/10">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Quit
                </Button>
                <div className="text-center">
                    <h2 className={cn(
                        "text-2xl font-black italic uppercase tracking-tighter transition-colors",
                        isComplete ? "text-purple-400" : "text-primary"
                    )}>
                        LEVEL {levelId}
                    </h2>
                    <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">
                        Circuit Architecture
                    </p>
                </div>
                <div className={cn(
                    "flex items-center gap-2 font-mono text-xl font-black px-4 py-1 rounded-full bg-slate-900 border border-white/10",
                    timeLeft < 10 ? "text-red-500 animate-pulse" : "text-yellow-400"
                )}>
                    <Timer className="h-5 w-5" />
                    {timeLeft}s
                </div>
            </header>

            <main className="flex-1 flex flex-col items-center justify-center gap-8 relative z-10">
                <div 
                    className={cn(
                        "grid gap-1.5 p-4 rounded-3xl border-4 transition-all duration-500 shadow-2xl",
                        isComplete ? "bg-purple-900/20 border-purple-500/50 shadow-purple-500/20" : "bg-slate-900 border-slate-800 shadow-black"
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
                            onClick={() => handleRotate(r, c)} 
                        />
                    )))}
                </div>

                <div className="flex gap-4">
                    <div className="text-center px-8 py-3 bg-slate-900 rounded-2xl border border-white/10 shadow-lg">
                        <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mb-1">Rotations</p>
                        <p className="text-3xl font-black text-white">{moves}</p>
                    </div>
                </div>
            </main>

            {isComplete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-6 animate-in fade-in duration-500 bg-black/40 backdrop-blur-md">
                    <Card className="max-w-sm w-full bg-slate-900 border-purple-500/50 p-8 text-center space-y-8 shadow-[0_0_80px_rgba(168,85,247,0.4)] animate-in zoom-in-110">
                        <div className="relative inline-block">
                            <Trophy className="h-28 w-28 text-yellow-400 animate-bounce" />
                            <Sparkles className="absolute -top-4 -right-4 h-12 w-12 text-purple-400 animate-pulse" />
                        </div>
                        <div>
                            <h2 className="text-5xl font-black italic uppercase tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-purple-400 to-white">
                                ENERGIZED
                            </h2>
                            <p className="text-purple-300 font-bold uppercase tracking-widest text-xs mt-2">Grid Connection Secure</p>
                        </div>
                        <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                            <p className="text-muted-foreground font-black text-[10px] uppercase mb-1">Efficiency Score</p>
                            <p className="text-5xl font-black text-white">{points}</p>
                        </div>
                        <div className="grid gap-3">
                            <Button size="lg" className="w-full h-16 text-xl rounded-full gap-3 bg-purple-600 hover:bg-purple-500 shadow-xl shadow-purple-900/20" onClick={() => router.push(`/gaming/circuit/${levelId + 1}`)}>
                                Next Circuit <ChevronRight className="h-6 w-6" />
                            </Button>
                            <Button variant="ghost" className="w-full text-muted-foreground font-bold" onClick={() => router.push('/gaming/circuit')}>
                                Return to Hub
                            </Button>
                        </div>
                    </Card>
                </div>
            )}

            {timeLeft <= 0 && !isComplete && (
                <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-6">
                    <Card className="max-w-sm w-full bg-slate-900 border-red-500/50 p-8 text-center space-y-6 animate-in zoom-in-95">
                        <AlertTriangle className="h-20 w-20 text-red-500 mx-auto" />
                        <h2 className="text-4xl font-black italic uppercase tracking-tighter text-white">SYSTEM OFFLINE</h2>
                        <p className="text-muted-foreground font-medium">The terminal timed out. Energy levels depleted.</p>
                        <Button className="w-full h-14 text-lg rounded-full bg-red-600 hover:bg-red-500" onClick={() => window.location.reload()}>
                            <RotateCcw className="mr-2" /> Re-Initialize
                        </Button>
                    </Card>
                </div>
            )}
            
            <style jsx global>{`
                @keyframes lightning-strike {
                    0%, 100% { opacity: 0; transform: scale(0.5) rotate(0deg); }
                    50% { opacity: 1; transform: scale(1.2) rotate(15deg); }
                }
                .animate-lightning-strike {
                    animation: lightning-strike linear infinite;
                }
                @keyframes flow {
                    from { stroke-dashoffset: 24; }
                    to { stroke-dashoffset: 0; }
                }
                .electric-flow {
                    stroke-dasharray: 10, 14;
                    animation: flow 0.5s linear infinite;
                }
            `}</style>
        </div>
    );
}

function TileComponent({ tile, onClick }: { tile: Tile, onClick: () => void }) {
    return (
        <button 
            onClick={onClick}
            className={cn(
                "aspect-square rounded-2xl flex items-center justify-center transition-all duration-300 relative group overflow-hidden border-2",
                tile.isPowered 
                    ? "bg-primary/20 border-primary/40 shadow-[inset_0_0_20px_rgba(var(--primary),0.2)]" 
                    : "bg-slate-800 border-white/5 hover:bg-slate-750 hover:border-white/10",
                tile.isFixed && "cursor-default border-yellow-500/30"
            )}
        >
            <div 
                className="w-full h-full p-2.5 transition-transform duration-300 ease-out"
                style={{ transform: `rotate(${tile.rotation * 90}deg)` }}
            >
                <TileIcon type={tile.type} isPowered={tile.isPowered || false} />
            </div>
            
            {tile.isFixed && (
                <div className="absolute top-2 left-2">
                    <div className="h-2 w-2 bg-yellow-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(250,204,21,0.6)]" />
                </div>
            )}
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
                    <line x1="50" y1="0" x2="50" y2="100" className={cn(color)} strokeWidth={strokeWidth} strokeLinecap="round" />
                    {isPowered && (
                        <line x1="50" y1="0" x2="50" y2="100" className="stroke-white/60 electric-flow" strokeWidth={strokeWidth - 8} strokeLinecap="round" />
                    )}
                </svg>
            );
        case 'bend':
            return (
                <svg viewBox="0 0 100 100" className="w-full h-full fill-none">
                    <path d="M 50 100 L 50 50 L 100 50" className={cn(color)} strokeWidth={strokeWidth} strokeLinejoin="round" strokeLinecap="round" />
                    {isPowered && (
                        <path d="M 50 100 L 50 50 L 100 50" className="stroke-white/60 electric-flow" strokeWidth={strokeWidth - 8} strokeLinejoin="round" strokeLinecap="round" />
                    )}
                </svg>
            );
        case 't-junction':
            return (
                <svg viewBox="0 0 100 100" className="w-full h-full fill-none">
                    <path d="M 50 0 L 50 100 M 50 50 L 100 50" className={cn(color)} strokeWidth={strokeWidth} strokeLinecap="round" />
                    {isPowered && (
                        <path d="M 50 0 L 50 100 M 50 50 L 100 50" className="stroke-white/60 electric-flow" strokeWidth={strokeWidth - 8} strokeLinecap="round" />
                    )}
                </svg>
            );
        case 'cross':
            return (
                <svg viewBox="0 0 100 100" className="w-full h-full fill-none">
                    <path d="M 50 0 L 50 100 M 0 50 L 100 50" className={cn(color)} strokeWidth={strokeWidth} strokeLinecap="round" />
                    {isPowered && (
                        <path d="M 50 0 L 50 100 M 0 50 L 100 50" className="stroke-white/60 electric-flow" strokeWidth={strokeWidth - 8} strokeLinecap="round" />
                    )}
                </svg>
            );
        case 'source':
            return (
                <svg viewBox="0 0 100 100" className="w-full h-full fill-none">
                    <rect x="15" y="20" width="45" height="60" className="fill-primary/20 stroke-primary" strokeWidth="2" rx="6" />
                    <circle cx="37" cy="50" r="10" className="fill-primary animate-pulse" />
                    <line x1="60" y1="50" x2="100" y2="50" className="stroke-primary" strokeWidth={strokeWidth} strokeLinecap="round" />
                    <line x1="70" y1="50" x2="100" y2="50" className="stroke-white/60 electric-flow" strokeWidth={strokeWidth - 8} strokeLinecap="round" />
                </svg>
            );
        case 'sink':
            return (
                <svg viewBox="0 0 100 100" className="w-full h-full fill-none">
                    <circle cx="65" cy="50" r="22" className={cn(isPowered ? "fill-primary/30 stroke-primary shadow-lg" : "stroke-slate-700")} strokeWidth="4" />
                    <line x1="0" y1="50" x2="43" y2="50" className={color} strokeWidth={strokeWidth} strokeLinecap="round" />
                    {isPowered && (
                        <>
                            <circle cx="65" cy="50" r="30" className="stroke-primary/50 animate-ping" strokeWidth="2" />
                            <path d="M 60 45 L 70 55 M 70 45 L 60 55" className="stroke-white" strokeWidth="4" strokeLinecap="round" />
                            <line x1="0" y1="50" x2="43" y2="50" className="stroke-white/60 electric-flow" strokeWidth={strokeWidth - 8} strokeLinecap="round" />
                        </>
                    )}
                </svg>
            );
        default:
            return null;
    }
}
