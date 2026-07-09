'use client';

import React, { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { ref, onValue, set, update, off } from 'firebase/database';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, ArrowLeft, Trophy, Zap, Timer, Brain, Sparkles, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';
import { getGridSize, getFlashSpeed, generateNextTile, GRID_COLORS } from '@/lib/memory-game-logic';

export async function generateStaticParams() {
    return [{ roomCode: 'lobby' }];
}

export default function MemoryMultiplayerRoom({ params }: { params: Promise<{ roomCode: string }> }) {
    const { roomCode } = React.use(params);
    const { database, user } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();

    const [game, setGame] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    
    // Local Game State
    const [round, setRound] = useState(1);
    const [sequence, setSequence] = useState<number[]>([]);
    const [playerIndex, setPlayerIndex] = useState(0);
    const [status, setStatus] = useState<'idle' | 'showing' | 'playing' | 'gameOver' | 'waiting'>('idle');
    const [activeTile, setActiveTile] = useState<number | null>(null);
    const isComponentMounted = useRef(true);

    const gridSize = getGridSize(round);
    const totalTiles = gridSize * gridSize;

    useEffect(() => {
        if (!database || !roomCode) return;

        const gameRef = ref(database, `games/memory/${roomCode}`);
        const unsubscribe = onValue(gameRef, (snapshot) => {
            if (snapshot.exists()) {
                const data = snapshot.val();
                setGame(data);
            } else {
                router.push('/gaming/memory/multiplayer');
                toast({ variant: 'destructive', title: 'Room closed' });
            }
            setIsLoading(false);
        });

        return () => {
            off(gameRef, 'value', unsubscribe);
            isComponentMounted.current = false;
        };
    }, [database, roomCode, router, toast]);

    const startGame = useCallback(() => {
        if (!database || !user) return;
        const firstTile = generateNextTile(getGridSize(1));
        setRound(1);
        setSequence([firstTile]);
        setPlayerIndex(0);
        setStatus('showing');
        
        update(ref(database, `games/memory/${roomCode}`), { status: 'playing' });
    }, [database, roomCode, user]);

    const handleStartMatch = () => {
        startGame();
    };

    // Playback Logic
    useEffect(() => {
        if (status === 'showing') {
            let i = 0;
            const speed = getFlashSpeed(round);
            const interval = setInterval(() => {
                if (!isComponentMounted.current) return;
                if (i < sequence.length) {
                    setActiveTile(sequence[i]);
                    setTimeout(() => { if (isComponentMounted.current) setActiveTile(null); }, speed * 0.7);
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

        setActiveTile(index);
        setTimeout(() => setActiveTile(null), 150);

        if (index === sequence[playerIndex]) {
            if (playerIndex === sequence.length - 1) {
                // Advance Round
                const nextR = round + 1;
                update(ref(database, `games/memory/${roomCode}/players/${user?.uid}`), { round: nextR });
                
                setTimeout(() => {
                    if (!isComponentMounted.current) return;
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

    const handleGameOver = () => {
        setStatus('gameOver');
        if (database && user) {
            update(ref(database, `games/memory/${roomCode}/players/${user.uid}`), { status: 'dead' });
            
            // Logic: if other player is already dead, set winner
            const other = Object.values(game.players).find((p: any) => p.id !== user.uid) as any;
            if (other && (other.status === 'dead' || game.status === 'finished')) {
                // Game actually finishes when both are done or someone wins
            }
        }
    };

    const me = user ? game?.players?.[user.uid] : null;
    const opponent = useMemo(() => {
        if (!user || !game?.players) return null;
        return Object.values(game.players).find((p: any) => p.id !== user.uid) as any;
    }, [game?.players, user?.uid]);

    // Check for Winner
    useEffect(() => {
        if (game?.status === 'playing' && me?.status === 'dead' && opponent?.status === 'dead') {
            let winnerId = 'draw';
            if (me.round > opponent.round) winnerId = me.id;
            else if (opponent.round > me.round) winnerId = opponent.id;
            
            update(ref(database, `games/memory/${roomCode}`), {
                status: 'finished',
                winner: winnerId
            });
        } else if (game?.status === 'playing' && me?.status === 'alive' && opponent?.status === 'dead') {
             // You can keep playing until you die, then winner determined.
        }
    }, [game, me, opponent, database, roomCode]);

    if (isLoading) return <div className="h-screen flex items-center justify-center bg-slate-950"><Loader2 className="animate-spin text-primary" /></div>;
    if (!game) return null;

    return (
        <div className="min-h-screen p-4 pb-24 relative overflow-hidden bg-background">
            <div className="max-w-xl mx-auto space-y-6 relative z-10">
                <div className="flex items-center justify-between">
                    <Button variant="ghost" onClick={() => router.push('/gaming/memory/multiplayer')} className="hover:bg-muted">
                        <ArrowLeft className="mr-2 h-4 w-4" /> Exit
                    </Button>
                    <div className="bg-pink-500/10 px-4 py-2 rounded-full font-mono font-bold text-pink-500 border border-pink-500/20">
                        DUEL: {roomCode}
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <DuelStat name="YOU" round={round} isAlive={me?.status === 'alive'} isMe />
                    <DuelStat name={opponent?.name || 'WAITING...'} round={opponent?.round || 1} isAlive={opponent?.status === 'alive'} />
                </div>

                {game.status === 'waiting' ? (
                    <Card className="bg-muted/30 border-dashed border-2 border-pink-500/30 p-12 text-center space-y-6 rounded-3xl">
                        <Loader2 className="h-12 w-12 animate-spin text-pink-500 mx-auto" />
                        <h2 className="text-2xl font-bold">Challenger Approaching</h2>
                        <p className="text-muted-foreground">Share code {roomCode} to begin the Memory Duel.</p>
                        {opponent && (
                            <Button size="lg" className="w-full h-16 rounded-full text-xl bg-pink-500 hover:bg-pink-600" onClick={handleStartMatch}>
                                <Zap className="mr-2 fill-current" /> Begin Match
                            </Button>
                        )}
                    </Card>
                ) : (
                    <div className="flex flex-col items-center gap-8">
                        <div className="text-center">
                            <h3 className="text-pink-500 font-black italic uppercase tracking-widest text-sm mb-1">
                                {status === 'showing' ? "Watch Closely" : (status === 'gameOver' ? "Failed" : "Your Turn")}
                            </h3>
                            <p className="text-4xl font-black">Round {round}</p>
                        </div>

                        <div 
                            className={cn(
                                "grid gap-3 p-4 rounded-3xl border-4 transition-all duration-300 shadow-2xl",
                                status === 'showing' ? "bg-muted/50 border-muted" : "bg-card border-pink-500/20",
                                status === 'gameOver' && "opacity-50 blur-[2px]"
                            )}
                            style={{ 
                                gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
                                width: 'min(90vw, 380px)',
                                aspectRatio: '1/1'
                            }}
                        >
                            {Array.from({ length: totalTiles }).map((_, i) => (
                                <button
                                    key={i}
                                    onClick={() => handleTileClick(i)}
                                    disabled={status !== 'playing' || activeTile !== null}
                                    className={cn(
                                        "rounded-xl transition-all duration-150",
                                        activeTile === i 
                                            ? cn(GRID_COLORS[i % GRID_COLORS.length], "brightness-125 scale-95 shadow-lg") 
                                            : "bg-muted"
                                    )}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {game.status === 'finished' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-6">
                    <Card className="max-w-sm w-full p-12 text-center space-y-8 rounded-3xl border-2 border-pink-500/20 animate-in zoom-in-110 bg-background">
                        <div className="relative inline-block">
                             <Trophy className={cn(
                                "h-24 w-24 mx-auto",
                                game.winner === user?.uid ? "text-yellow-400 animate-bounce" : "text-slate-600 grayscale"
                            )} />
                            {game.winner === user?.uid && <Sparkles className="absolute -top-2 -right-2 h-10 w-10 text-pink-500 animate-pulse" />}
                        </div>
                        <h2 className="text-5xl font-black italic uppercase tracking-tighter">
                            {game.winner === user?.uid ? "VICTORY!" : (game.winner === 'draw' ? "STALEMATE" : "DEFEAT")}
                        </h2>
                        <p className="text-muted-foreground font-medium">
                            {game.winner === user?.uid ? "Your memory is superior!" : "The opponent had a stronger recall."}
                        </p>
                        <Button size="lg" className="w-full h-16 text-xl rounded-full bg-pink-500 hover:bg-pink-600" onClick={() => router.push('/gaming/memory')}>
                            Back to Lobby
                        </Button>
                    </Card>
                </div>
            )}
        </div>
    );
}

function DuelStat({ name, round, isAlive, isMe = false }: any) {
    return (
        <Card className={cn("p-4 bg-muted/20 backdrop-blur-sm border-2 rounded-2xl", isMe ? "border-pink-500/50" : "border-border")}>
            <div className="flex items-center justify-between mb-2">
                <p className="text-[10px] font-black uppercase tracking-widest opacity-60">{name}</p>
                {!isAlive && <XCircle className="h-3 w-3 text-red-500" />}
            </div>
            <div className="flex items-center justify-between">
                <span className="text-lg font-black">RD {round}</span>
                <span className={cn("text-[8px] px-2 py-0.5 rounded-full font-bold uppercase", isAlive ? "bg-green-50 text-white" : "bg-red-500 text-white")}>
                    {isAlive ? 'Alive' : 'Out'}
                </span>
            </div>
        </Card>
    );
}
