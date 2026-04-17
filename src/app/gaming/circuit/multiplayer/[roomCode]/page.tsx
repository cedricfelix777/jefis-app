
'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { ref, onValue, set, update, off } from 'firebase/database';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, ArrowLeft, Trophy, Zap, Timer, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Grid, generateLevel, checkConnectivity, isLevelComplete, TileType, isLevelComplete as checkWin } from '@/lib/circuit-game-logic';
import { Progress } from '@/components/ui/progress';

export default function CircuitMultiplayerRoom({ params }: { params: Promise<{ roomCode: string }> }) {
    const { roomCode } = React.use(params);
    const { database, user } = useFirebase();
    const [game, setGame] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [localGrid, setLocalGrid] = useState<Grid | null>(null);
    const [currentLevelId, setCurrentLevelId] = useState(1);
    
    const router = useRouter();
    const { toast } = useToast();

    useEffect(() => {
        if (!database || !roomCode) return;

        const gameRef = ref(database, `games/circuit/${roomCode}`);
        const unsubscribe = onValue(gameRef, (snapshot) => {
            if (snapshot.exists()) {
                const data = snapshot.val();
                setGame(data);
                
                if (data.status === 'playing' && !localGrid) {
                    initLevel(1);
                }
            } else {
                router.push('/gaming/circuit/multiplayer');
                toast({ variant: 'destructive', title: 'Room closed' });
            }
            setIsLoading(false);
        });

        return () => off(gameRef, 'value', unsubscribe);
    }, [database, roomCode, router, toast, localGrid]);

    const initLevel = (lvlId: number) => {
        const grid = generateLevel(10 + lvlId); // Fixed difficulty for race
        setLocalGrid(checkConnectivity(grid));
    };

    const handleRotate = (r: number, c: number) => {
        if (!localGrid || game.status !== 'playing' || game.winner) return;
        if (localGrid[r][c].isFixed) return;

        const newGrid = [...localGrid];
        newGrid[r][c] = {
            ...newGrid[r][c],
            rotation: (newGrid[r][c].rotation + 1) % 4
        };

        const updatedGrid = checkConnectivity(newGrid);
        setLocalGrid(updatedGrid);

        if (checkWin(updatedGrid)) {
            handleLevelUp();
        }
    };

    const handleLevelUp = () => {
        if (!user || !database) return;
        const nextLevel = currentLevelId + 1;
        const target = game.targetLevels || 5;

        if (currentLevelId >= target) {
            update(ref(database, `games/circuit/${roomCode}`), {
                winner: user.uid,
                status: 'finished'
            });
            return;
        }

        update(ref(database, `games/circuit/${roomCode}/players/${user.uid}`), {
            level: nextLevel
        });
        
        setCurrentLevelId(nextLevel);
        initLevel(nextLevel);
        toast({ title: "Level Complete!", description: "Next circuit ready." });
    };

    const handleStartMatch = () => {
        if (!database) return;
        update(ref(database, `games/circuit/${roomCode}`), {
            status: 'playing',
            startTime: Date.now()
        });
    };

    const me = user ? game?.players?.[user.uid] : null;
    const opponent = useMemo(() => {
        if (!user || !game?.players) return null;
        return Object.values(game.players).find((p: any) => p.id !== user.uid) as any;
    }, [game?.players, user?.uid]);

    if (isLoading) return <div className="h-screen flex items-center justify-center bg-slate-950"><Loader2 className="animate-spin text-primary" /></div>;
    if (!game) return null;

    const target = game.targetLevels || 5;

    return (
        <div className="min-h-screen bg-slate-950 text-white p-4 pb-24">
            <div className="max-w-xl mx-auto space-y-6">
                <div className="flex items-center justify-between">
                    <Button variant="ghost" onClick={() => router.push('/gaming/circuit/multiplayer')} className="text-white">
                        <ArrowLeft className="mr-2 h-4 w-4" /> Exit
                    </Button>
                    <div className="bg-primary/10 px-4 py-2 rounded-full font-mono font-bold text-primary">
                        MATCH: {roomCode}
                    </div>
                </div>

                {/* Progress Tracker */}
                <div className="grid grid-cols-2 gap-4">
                    <PlayerStat name="YOU" current={me?.level || 1} total={target} isMe />
                    <PlayerStat name={opponent?.name || 'WAITING...'} current={opponent?.level || 1} total={target} />
                </div>

                {game.status === 'waiting' ? (
                    <Card className="bg-slate-900 border-dashed border-2 border-primary/30 p-12 text-center space-y-6">
                        <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
                        <h2 className="text-2xl font-bold">Waiting for Challenger</h2>
                        <p className="text-muted-foreground">Share code {roomCode} to start the race.</p>
                        {opponent && (
                            <Button size="lg" className="w-full h-16 rounded-full text-xl" onClick={handleStartMatch}>
                                <Zap className="mr-2 fill-current" /> Start Speed Run
                            </Button>
                        )}
                    </Card>
                ) : (
                    <div className="flex flex-col items-center gap-8">
                        <div className="text-center">
                            <h3 className="text-primary font-black italic uppercase tracking-widest text-sm">Target: Restore 5 Grids</h3>
                            <p className="text-3xl font-bold">Current: Circuit {currentLevelId}</p>
                        </div>

                        {localGrid && (
                            <div 
                                className="grid gap-1 bg-slate-900 p-2 rounded-2xl border-4 border-slate-800 shadow-2xl relative"
                                style={{ 
                                    gridTemplateColumns: `repeat(${localGrid[0].length}, minmax(0, 1fr))`,
                                    width: 'min(90vw, 400px)'
                                }}
                            >
                                {localGrid.map((row, r) => row.map((tile, c) => (
                                    <div key={`${r}-${c}`} onClick={() => handleRotate(r, c)} className={cn(
                                        "aspect-square rounded-md flex items-center justify-center transition-all cursor-pointer",
                                        tile.isPowered ? "bg-primary/20" : "bg-slate-800 hover:bg-slate-700"
                                    )}>
                                        <div style={{ transform: `rotate(${tile.rotation * 90}deg)` }} className="w-full h-full p-2">
                                            <TileIcon type={tile.type} isPowered={tile.isPowered || false} />
                                        </div>
                                    </div>
                                )))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {game.status === 'finished' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-6">
                    <Card className="max-w-sm w-full bg-slate-900 p-12 text-center space-y-8 animate-in zoom-in-110">
                        <Trophy className={cn(
                            "h-24 w-24 mx-auto",
                            game.winner === user?.uid ? "text-yellow-500 animate-bounce" : "text-slate-600 grayscale"
                        )} />
                        <h2 className="text-5xl font-black italic uppercase tracking-tighter">
                            {game.winner === user?.uid ? "VICTORY!" : "DEFEAT"}
                        </h2>
                        <p className="text-muted-foreground">
                            {game.winner === user?.uid ? "You are the master engineer!" : "Your opponent restored power faster."}
                        </p>
                        <Button size="lg" className="w-full h-16 text-xl rounded-full" onClick={() => router.push('/gaming/circuit')}>
                            Back to Hub
                        </Button>
                    </Card>
                </div>
            )}
        </div>
    );
}

function PlayerStat({ name, current, total, isMe = false }: any) {
    const pct = (current / total) * 100;
    return (
        <Card className={cn("p-4 bg-slate-900 border-slate-800", isMe && "border-primary/50")}>
            <p className="text-[10px] font-black uppercase tracking-widest mb-2 opacity-60">{name}</p>
            <div className="flex items-center justify-between mb-1">
                <span className="text-lg font-black">{current}/{total}</span>
                <span className="text-[10px] opacity-60">Circuit LVL</span>
            </div>
            <Progress value={pct} className="h-1 bg-slate-800" />
        </Card>
    );
}

function TileIcon({ type, isPowered }: { type: TileType, isPowered: boolean }) {
    const color = isPowered ? "stroke-primary" : "stroke-slate-500";
    const strokeWidth = 10;
    switch (type) {
        case 'straight': return <svg viewBox="0 0 100 100" className="w-full h-full fill-none"><line x1="50" y1="0" x2="50" y2="100" className={color} strokeWidth={strokeWidth} strokeLinecap="round" /></svg>;
        case 'bend': return <svg viewBox="0 0 100 100" className="w-full h-full fill-none"><path d="M 50 0 L 50 50 L 100 50" className={color} strokeWidth={strokeWidth} strokeLinejoin="round" strokeLinecap="round" /></svg>;
        case 't-junction': return <svg viewBox="0 0 100 100" className="w-full h-full fill-none"><path d="M 50 0 L 50 100 M 50 50 L 100 50" className={color} strokeWidth={strokeWidth} strokeLinecap="round" /></svg>;
        case 'cross': return <svg viewBox="0 0 100 100" className="w-full h-full fill-none"><path d="M 50 0 L 50 100 M 0 50 L 100 50" className={color} strokeWidth={strokeWidth} strokeLinecap="round" /></svg>;
        case 'source': return <svg viewBox="0 0 100 100" className="w-full h-full fill-none"><rect x="30" y="30" width="40" height="40" className="fill-primary" rx="4" /><line x1="70" y1="50" x2="100" y2="50" className="stroke-primary" strokeWidth={strokeWidth} /></svg>;
        case 'sink': return <svg viewBox="0 0 100 100" className="w-full h-full fill-none"><circle cx="50" cy="50" r="20" className={isPowered ? "fill-primary" : "fill-slate-600"} /><line x1="0" y1="50" x2="30" y2="50" className={color} strokeWidth={strokeWidth} /></svg>;
        default: return null;
    }
}
