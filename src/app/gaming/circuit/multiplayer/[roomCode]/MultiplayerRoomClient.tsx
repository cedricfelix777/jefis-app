"use client";

import React, { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { ref, onValue, update, off } from 'firebase/database';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, ArrowLeft, Trophy, Zap, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Grid, generateLevel, checkConnectivity, isLevelComplete, TileType } from '@/lib/circuit-game-logic';
import { Progress } from '@/components/ui/progress';
import { GameChat } from '@/components/game-chat';

/**
 * @fileOverview High-Fidelity Circuit Multiplayer Gaming Node.
 * Handles real-time state synchronization via RTDB Pulse.
 */
interface Props { params?: any; roomCode?: string; }
export default function GameClient({ params, roomCode: roomCodeProp }: Props) {
  const roomCode = roomCodeProp ?? (params as any)?.roomCode;
    const { database, user } = useFirebase() || {};
    const [game, setGame] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [localGrid, setLocalGrid] = useState<Grid | null>(null);
    const [currentLevelId, setCurrentLevelId] = useState(1);
    const [isLevelJustWon, setIsLevelJustWon] = useState(false);
    
    const router = useRouter();
    const { toast } = useToast();

    useEffect(() => {
        if (!database || !roomCode) return;

        const gameRef = ref(database, `games/circuit/${roomCode}`);
        const unsubscribe = onValue(gameRef, (snapshot) => {
            if (snapshot.exists()) {
                const data = snapshot.val();
                setGame(data);
                
                // Initialize local grid node when match transitions to playing
                if (data.status === 'playing' && !localGrid) {
                    const grid = generateLevel(10 + 1 + Math.floor(Math.random() * 100));
                    setLocalGrid(checkConnectivity(grid));
                    setIsLevelJustWon(false);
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
        const grid = generateLevel(10 + lvlId + Math.floor(Math.random() * 100)); // Varied difficulty
        setLocalGrid(checkConnectivity(grid));
        setIsLevelJustWon(false);
    };

    const handleRotate = (r: number, c: number) => {
        if (!localGrid || game.status !== 'playing' || game.winner || isLevelJustWon) return;
        if (localGrid[r][c].isFixed) return;

        const newGrid = localGrid.map((row, ri) => row.map((tile, ci) => {
            if (ri === r && ci === c) return { ...tile, rotation: (tile.rotation + 1) % 4 };
            return tile;
        }));

        const updatedGrid = checkConnectivity(newGrid);
        setLocalGrid(updatedGrid);

        if (isLevelComplete(updatedGrid)) {
            setIsLevelJustWon(true);
            setTimeout(() => handleLevelUp(), 800); // Small pause for animation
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
        toast({ title: "Circuit Restored!", description: "Advancing to next grid." });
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
    }, [game?.players, user]);

    if (isLoading) return <div className="h-screen flex items-center justify-center bg-slate-950"><Loader2 className="animate-spin text-primary" /></div>;
    if (!game) return null;

    const target = game.targetLevels || 5;

    return (
        <div className={cn(
            "min-h-screen transition-colors duration-1000 p-4 pb-24 relative overflow-hidden",
            isLevelJustWon ? "bg-indigo-950" : "bg-slate-950"
        )}>
             <GameChat roomCode={roomCode} gameType="circuit" />
             
             {isLevelJustWon && (
                <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
                    <div className="absolute inset-0 bg-purple-500/10 animate-pulse" />
                    {[...Array(6)].map((_, i) => (
                        <div 
                            key={i}
                            className="absolute bg-purple-400/30 w-[1px] h-32 blur-[2px] animate-lightning-mp"
                            style={{
                                left: `${Math.random() * 100}%`,
                                top: `${Math.random() * 100}%`,
                                transform: `rotate(${Math.random() * 360}deg)`,
                                animationDelay: `${Math.random() * 0.5}s`
                            }}
                        />
                    ))}
                </div>
            )}

            <div className="max-w-xl mx-auto space-y-6 relative z-10">
                <div className="flex items-center justify-between">
                    <Button variant="ghost" onClick={() => router.push('/gaming/circuit')} className="text-white hover:bg-white/10 rounded-full h-10 px-4">
                        <ArrowLeft className="mr-2 h-4 w-4" /> Exit
                    </Button>
                    <div className="bg-primary/10 px-4 py-2 rounded-full font-mono font-bold text-primary border border-primary/20">
                        MATCH: {roomCode}
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <PlayerStat name="YOU" current={me?.level || 1} total={target} isMe />
                    <PlayerStat name={opponent?.name || 'WAITING...'} current={opponent?.level || 1} total={target} />
                </div>

                {game.status === 'waiting' ? (
                    <Card className="bg-slate-900 border-dashed border-2 border-primary/30 p-12 text-center space-y-6 rounded-3xl">
                        <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
                        <h2 className="text-2xl font-bold text-white">Challenger Approaching</h2>
                        <p className="text-muted-foreground">Share code {roomCode} to begin the Speed Run.</p>
                        {opponent && (
                            <Button size="lg" className="w-full h-16 rounded-full text-xl bg-primary hover:bg-primary/90" onClick={handleStartMatch}>
                                <Zap className="mr-2 fill-current" /> Start Speed Run
                            </Button>
                        )}
                    </Card>
                ) : (
                    <div className="flex flex-col items-center gap-8">
                        <div className="text-center">
                            <h3 className="text-primary font-black italic uppercase tracking-widest text-sm mb-1">Target: {target} Grids</h3>
                            <p className="text-4xl font-black text-white">Grid {currentLevelId}</p>
                        </div>

                        {localGrid && (
                            <div 
                                className="grid gap-1.5 bg-slate-900/50 p-3 rounded-3xl border-4 border-slate-800 shadow-2xl relative backdrop-blur-sm"
                                style={{ 
                                    gridTemplateColumns: `repeat(${localGrid[0].length}, minmax(0, 1fr))`,
                                    width: 'min(90vw, 400px)'
                                }}
                            >
                                {localGrid.map((row, r) => row.map((tile, c) => (
                                    <div 
                                        key={`${r}-${c}`} 
                                        onClick={() => handleRotate(r, c)} 
                                        className={cn(
                                            "aspect-square rounded-xl flex items-center justify-center transition-all cursor-pointer border-2",
                                            tile.isPowered 
                                                ? "bg-primary/20 border-primary/40 shadow-[inset_0_0_15px_rgba(var(--primary),0.2)]" 
                                                : "bg-slate-800 border-white/5 hover:bg-slate-700"
                                        )}
                                    >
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
                    <Card className="max-w-sm w-full bg-slate-900 p-12 text-center space-y-8 rounded-3xl border-2 border-white/10 animate-in zoom-in-110">
                        <div className="relative inline-block">
                             <Trophy className={cn(
                                "h-24 w-24 mx-auto",
                                game.winner === user?.uid ? "text-yellow-400 animate-bounce" : "text-slate-600 grayscale"
                            )} />
                            {game.winner === user?.uid && <Sparkles className="absolute -top-2 -right-2 h-10 w-10 text-primary animate-pulse" />}
                        </div>
                        <h2 className="text-5xl font-black italic uppercase tracking-tighter text-white">
                            {game.winner === user?.uid ? "VICTORY!" : "DEFEAT"}
                        </h2>
                        <p className="text-muted-foreground font-medium leading-relaxed">
                            {game.winner === user?.uid ? "You out-engineered the competition!" : "Your opponent reached the target faster."}
                        </p>
                        <Button size="lg" className="w-full h-16 text-xl rounded-full bg-primary" onClick={() => router.push('/gaming/circuit')}>
                            Back to Hub
                        </Button>
                    </Card>
                </div>
            )}

            <style jsx global>{`
                @keyframes lightning-mp {
                    0%, 100% { opacity: 0; }
                    50% { opacity: 0.8; }
                }
                .animate-lightning-mp {
                    animation: lightning-mp 0.3s ease-out infinite;
                }
            `}</style>
        </div>
    );
}

function PlayerStat({ name, current, total, isMe = false }: any) {
    const pct = (current / total) * 100;
    return (
        <Card className={cn("p-4 bg-slate-900/50 backdrop-blur-sm border-2 rounded-2xl", isMe ? "border-primary/50" : "border-white/5")}>
            <p className="text-[10px] font-black uppercase tracking-widest mb-2 opacity-60 text-white">{name}</p>
            <div className="flex items-center justify-between mb-1">
                <span className="text-lg font-black text-white">{current}/{total}</span>
                <span className="text-[10px] opacity-60 font-bold text-white">GRID</span>
            </div>
            <Progress value={pct} className="h-1.5 bg-slate-800" />
        </Card>
    );
}

function TileIcon({ type, isPowered }: { type: TileType, isPowered: boolean }) {
    const color = isPowered ? "stroke-primary" : "stroke-slate-500";
    const strokeWidth = 10;
    switch (type) {
        case 'straight': return <svg viewBox="0 0 100 100" className="w-full h-full fill-none"><line x1="50" y1="0" x2="50" y2="100" className={color} strokeWidth={strokeWidth} strokeLinecap="round" /></svg>;
        case 'bend': return <svg viewBox="0 0 100 100" className="w-full h-full fill-none"><path d="M 50 100 L 50 50 L 100 50" className={color} strokeWidth={strokeWidth} strokeLinejoin="round" strokeLinecap="round" /></svg>;
        case 't-junction': return <svg viewBox="0 0 100 100" className="w-full h-full fill-none"><path d="M 50 0 L 50 100 M 50 50 L 100 50" className={color} strokeWidth={strokeWidth} strokeLinecap="round" /></svg>;
        case 'cross': return <svg viewBox="0 0 100 100" className="w-full h-full fill-none"><path d="M 50 0 L 50 100 M 0 50 L 100 50" className={color} strokeWidth={strokeWidth} strokeLinecap="round" /></svg>;
        case 'source': return <svg viewBox="0 0 100 100" className="w-full h-full fill-none"><rect x="30" y="30" width="40" height="40" className="fill-primary" rx="4" /><line x1="70" y1="50" x2="100" y2="50" className="stroke-primary" strokeWidth={strokeWidth} /></svg>;
        case 'sink': return <svg viewBox="0 0 100 100" className="w-full h-full fill-none"><circle cx="50" cy="50" r="20" className={isPowered ? "fill-primary shadow-lg" : "fill-slate-600"} /><line x1="0" y1="50" x2="30" y2="50" className={color} strokeWidth={strokeWidth} /></svg>;
        default: return null;
    }
}
