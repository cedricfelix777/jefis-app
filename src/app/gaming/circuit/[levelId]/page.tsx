'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Loader2, ArrowLeft, Zap, Timer, RotateCcw, AlertTriangle, ChevronRight, Trophy } from 'lucide-react';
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
            setTimeLeft(prev => prev - 1);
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

    const addTime = () => {
        const cost = 50;
        if ((stats?.totalPoints || 0) < cost) {
            toast({ variant: 'destructive', title: "Not enough points", description: "You need 50 points to add time." });
            return;
        }
        setTimeLeft(prev => prev + 30);
        toast({ title: "+30 Seconds!", description: "Points deducted." });
    };

    if (!grid) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;

    return (
        <div className="min-h-screen bg-slate-950 text-white flex flex-col p-4 pb-24">
            <header className="max-w-xl mx-auto w-full flex items-center justify-between py-6">
                <Button variant="ghost" onClick={() => router.push('/gaming/circuit')} className="text-white">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Quit
                </Button>
                <div className="text-center">
                    <h2 className="text-xl font-bold font-headline text-primary">LEVEL {levelId}</h2>
                    <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
                        {levelId <= 10 ? 'Junior Engineer' : 'Power Specialist'}
                    </p>
                </div>
                <div className={cn(
                    "flex items-center gap-2 font-mono text-xl font-black",
                    timeLeft < 10 ? "text-red-500 animate-pulse" : "text-yellow-400"
                )}>
                    <Timer className="h-5 w-5" />
                    {timeLeft}s
                </div>
            </header>

            <main className="flex-1 flex flex-col items-center justify-center gap-8">
                <div 
                    className="grid gap-1 bg-slate-900 p-3 rounded-2xl border-4 border-slate-800 shadow-[0_0_40px_rgba(0,0,0,0.5)] relative overflow-hidden"
                    style={{ 
                        gridTemplateColumns: `repeat(${grid[0].length}, minmax(0, 1fr))`,
                        width: 'min(90vw, 450px)'
                    }}
                >
                    {/* Animated background lines */}
                    <div className="absolute inset-0 opacity-5 pointer-events-none bg-[radial-gradient(circle_at_center,_var(--primary)_0%,_transparent_70%)]" />
                    
                    {grid.map((row, r) => row.map((tile, c) => (
                        <TileComponent 
                            key={`${r}-${c}`} 
                            tile={tile} 
                            onClick={() => handleRotate(r, c)} 
                        />
                    )))}
                </div>

                <div className="flex gap-4">
                    <div className="text-center px-6 py-2 bg-slate-900 rounded-xl border border-slate-800">
                        <p className="text-[10px] text-muted-foreground uppercase font-bold">Moves</p>
                        <p className="text-2xl font-black">{moves}</p>
                    </div>
                    <Button variant="outline" size="lg" className="rounded-xl bg-slate-900 border-slate-800 text-white h-auto py-3 px-6 hover:bg-slate-800" onClick={addTime}>
                        <Zap className="h-4 w-4 mr-2 text-primary" />
                        +30s (50pts)
                    </Button>
                </div>
            </main>

            {timeLeft <= 0 && !isComplete && (
                <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-6">
                    <Card className="max-w-sm w-full bg-slate-900 border-red-500/50 p-8 text-center space-y-6 animate-in zoom-in-95">
                        <AlertTriangle className="h-20 w-20 text-red-500 mx-auto" />
                        <h2 className="text-4xl font-black italic uppercase tracking-tighter">GRID FAILURE</h2>
                        <p className="text-muted-foreground">The clock ran out before the connection was restored.</p>
                        <Button className="w-full h-14 text-lg rounded-full" onClick={() => window.location.reload()}>
                            <RotateCcw className="mr-2" /> Try Again
                        </Button>
                    </Card>
                </div>
            )}

            {isComplete && (
                <div className="fixed inset-0 z-50 bg-primary/20 backdrop-blur-xl flex items-center justify-center p-6 animate-in fade-in duration-500">
                    <Card className="max-w-sm w-full bg-slate-900 border-primary/50 p-8 text-center space-y-6 shadow-[0_0_50px_rgba(var(--primary),0.3)] animate-in zoom-in-110">
                        <div className="relative inline-block">
                            <Trophy className="h-24 w-24 text-yellow-500 animate-bounce" />
                            <Zap className="absolute -top-2 -right-2 h-10 w-10 text-primary animate-pulse" />
                        </div>
                        <h2 className="text-4xl font-black italic uppercase tracking-tighter text-primary">POWER RESTORED</h2>
                        <div className="space-y-1">
                            <p className="text-muted-foreground font-bold">Efficiency Score</p>
                            <p className="text-5xl font-black text-white">{points}</p>
                        </div>
                        <div className="grid gap-3 pt-4">
                            <Button size="lg" className="w-full h-16 text-xl rounded-full gap-2" onClick={() => router.push(`/gaming/circuit/${levelId + 1}`)}>
                                Next Level <ChevronRight />
                            </Button>
                            <Button variant="ghost" className="w-full text-muted-foreground" onClick={() => router.push('/gaming/circuit')}>
                                Return to Lobby
                            </Button>
                        </div>
                    </Card>
                </div>
            )}
            
            <style jsx global>{`
                @keyframes flow {
                    from { stroke-dashoffset: 20; }
                    to { stroke-dashoffset: 0; }
                }
                .electric-flow {
                    stroke-dasharray: 8, 12;
                    animation: flow 0.4s linear infinite;
                }
                .source-pulse {
                    filter: drop-shadow(0 0 5px hsl(var(--primary)));
                }
            `}</style>
        </div>
    );
}

function TileComponent({ tile, onClick }: { tile: Tile, onClick: () => void }) {
    const rotationDeg = tile.rotation * 90;
    
    return (
        <button 
            onClick={onClick}
            className={cn(
                "aspect-square rounded-xl flex items-center justify-center transition-all duration-300 relative group",
                tile.isPowered ? "bg-primary/20 shadow-[inset_0_0_15px_rgba(var(--primary),0.2)]" : "bg-slate-800 hover:bg-slate-750",
                tile.isFixed && "cursor-default"
            )}
        >
            <div 
                className="w-full h-full p-2 transition-transform duration-300"
                style={{ transform: `rotate(${rotationDeg}deg)` }}
            >
                <TileIcon type={tile.type} isPowered={tile.isPowered || false} />
            </div>
            
            {tile.isFixed && (
                <div className="absolute top-1 left-1">
                    <div className="h-1.5 w-1.5 bg-yellow-500 rounded-full animate-pulse shadow-[0_0_5px_yellow]" />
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
                        <line x1="50" y1="0" x2="50" y2="100" className="stroke-white/50 electric-flow" strokeWidth={strokeWidth - 8} strokeLinecap="round" />
                    )}
                </svg>
            );
        case 'bend':
            return (
                <svg viewBox="0 0 100 100" className="w-full h-full fill-none">
                    <path d="M 50 0 L 50 50 L 100 50" className={cn(color)} strokeWidth={strokeWidth} strokeLinejoin="round" strokeLinecap="round" />
                    {isPowered && (
                        <path d="M 50 0 L 50 50 L 100 50" className="stroke-white/50 electric-flow" strokeWidth={strokeWidth - 8} strokeLinejoin="round" strokeLinecap="round" />
                    )}
                </svg>
            );
        case 't-junction':
            return (
                <svg viewBox="0 0 100 100" className="w-full h-full fill-none">
                    <path d="M 50 0 L 50 100 M 50 50 L 100 50" className={cn(color)} strokeWidth={strokeWidth} strokeLinecap="round" />
                    {isPowered && (
                        <path d="M 50 0 L 50 100 M 50 50 L 100 50" className="stroke-white/50 electric-flow" strokeWidth={strokeWidth - 8} strokeLinecap="round" />
                    )}
                </svg>
            );
        case 'cross':
            return (
                <svg viewBox="0 0 100 100" className="w-full h-full fill-none">
                    <path d="M 50 0 L 50 100 M 0 50 L 100 50" className={cn(color)} strokeWidth={strokeWidth} strokeLinecap="round" />
                    {isPowered && (
                        <path d="M 50 0 L 50 100 M 0 50 L 100 50" className="stroke-white/50 electric-flow" strokeWidth={strokeWidth - 8} strokeLinecap="round" />
                    )}
                </svg>
            );
        case 'source':
            return (
                <svg viewBox="0 0 100 100" className="w-full h-full fill-none">
                    <rect x="20" y="20" width="40" height="60" className="fill-primary/20 stroke-primary" strokeWidth="2" rx="4" />
                    <circle cx="40" cy="50" r="10" className="fill-primary animate-pulse" />
                    <line x1="60" y1="50" x2="100" y2="50" className="stroke-primary" strokeWidth={strokeWidth} strokeLinecap="round" />
                    <line x1="70" y1="50" x2="100" y2="50" className="stroke-white/50 electric-flow" strokeWidth={strokeWidth - 8} strokeLinecap="round" />
                </svg>
            );
        case 'sink':
            return (
                <svg viewBox="0 0 100 100" className="w-full h-full fill-none">
                    <circle cx="60" cy="50" r="22" className={cn(isPowered ? "fill-primary/30 stroke-primary shadow-lg" : "stroke-slate-700")} strokeWidth="4" />
                    <line x1="0" y1="50" x2="38" y2="50" className={color} strokeWidth={strokeWidth} strokeLinecap="round" />
                    {isPowered && (
                        <>
                            <circle cx="60" cy="50" r="30" className="stroke-primary/40 animate-ping" strokeWidth="2" />
                            <path d="M 55 45 L 65 55 M 65 45 L 55 55" className="stroke-white" strokeWidth="4" strokeLinecap="round" />
                            <line x1="0" y1="50" x2="38" y2="50" className="stroke-white/50 electric-flow" strokeWidth={strokeWidth - 8} strokeLinecap="round" />
                        </>
                    )}
                </svg>
            );
        default:
            return null;
    }
}
