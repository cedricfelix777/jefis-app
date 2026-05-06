'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { ref, onValue, set, update, off } from 'firebase/database';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, ArrowLeft, Trophy, Hand, Scissors, Square, RefreshCcw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { DEFAULT_SETTINGS, type GameSettings, vibrate, playSound, getNatureBg } from '@/lib/sensory-utils';

type Choice = 'rock' | 'paper' | 'scissors' | null;

type Player = {
    id: string;
    name: string;
    choice: Choice;
};

type GameState = {
    code: string;
    players: Record<string, Player>;
    status: 'waiting' | 'playing' | 'finished';
    winner?: string | 'draw';
};

const choices = [
    { id: 'rock', icon: Square, label: 'Rock' },
    { id: 'paper', icon: Hand, label: 'Paper' },
    { id: 'scissors', icon: Scissors, label: 'Scissors' },
] as const;

export default function RPSRoomPage({ params }: { params: Promise<{ roomCode: string }> }) {
    const { roomCode } = React.use(params);
    const { database, user } = useFirebase();
    const [game, setGame] = useState<GameState | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();
    const { toast } = useToast();
    const [gameSettings] = useLocalStorage<GameSettings>('gameSettings', DEFAULT_SETTINGS);

    useEffect(() => {
        if (!database || !roomCode) return;

        const gameRef = ref(database, `games/rps/${roomCode}`);
        const unsubscribe = onValue(gameRef, (snapshot) => {
            if (snapshot.exists()) {
                const data = snapshot.val();
                setGame(data);
                
                const players = Object.values(data.players || {}) as Player[];
                if (players.length === 2 && players.every(p => p.choice) && data.status !== 'finished') {
                    determineWinner(players, gameRef);
                }
            } else {
                router.push('/gaming/rps');
                toast({ variant: 'destructive', title: 'Room closed' });
            }
            setIsLoading(false);
        });

        return () => off(gameRef, 'value', unsubscribe);
    }, [database, roomCode, router, toast]);

    const determineWinner = (players: Player[], gameRef: any) => {
        const p1 = players[0];
        const p2 = players[1];
        let winner: string | 'draw' = 'draw';

        if (p1.choice !== p2.choice) {
            if (
                (p1.choice === 'rock' && p2.choice === 'scissors') ||
                (p1.choice === 'paper' && p2.choice === 'rock') ||
                (p1.choice === 'scissors' && p2.choice === 'paper')
            ) {
                winner = p1.id;
            } else {
                winner = p2.id;
            }
        }

        if (winner === user?.uid) {
            vibrate(100, gameSettings);
            playSound('victory', gameSettings);
        } else if (winner === 'draw') {
            vibrate(50, gameSettings);
            playSound('click', gameSettings);
        } else {
            vibrate([30, 20, 30], gameSettings);
            playSound('error', gameSettings);
        }

        update(gameRef, { status: 'finished', winner });
    };

    const handleChoice = (choice: Choice) => {
        if (!user || !database || !game || game.status === 'finished') return;
        vibrate(30, gameSettings);
        playSound('click', gameSettings);
        const playerRef = ref(database, `games/rps/${roomCode}/players/${user.uid}/choice`);
        set(playerRef, choice);
    };

    const handlePlayAgain = () => {
        if (!database || !game) return;
        const gameRef = ref(database, `games/rps/${roomCode}`);
        const updates: any = { status: 'playing', winner: null };
        Object.keys(game.players).forEach(uid => {
            updates[`players/${uid}/choice`] = null;
        });
        update(gameRef, updates);
        playSound('click', gameSettings);
    };

    const me = user ? game?.players?.[user.uid] : null;
    const opponent = useMemo(() => {
        if (!user || !game?.players) return null;
        return Object.values(game.players).find(p => p.id !== user.uid);
    }, [game?.players, user?.uid]);

    if (isLoading) return <div className="h-screen flex items-center justify-center bg-slate-950"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>;
    if (!game) return null;

    return (
        <div 
            className="min-h-screen transition-all duration-1000 flex flex-col p-4 pb-24 overflow-hidden relative bg-cover bg-center"
            style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.7)), url(${getNatureBg(15)})` }}
        >
            <div className="flex items-center justify-between mb-8 max-w-4xl mx-auto w-full relative z-10">
                <Button variant="ghost" onClick={() => router.push('/gaming/rps')} className="text-white hover:bg-white/10 rounded-full h-10 px-4">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Exit
                </Button>
                <div className="bg-primary/20 backdrop-blur-md px-4 py-2 rounded-full font-mono font-bold text-primary border border-primary/20 shadow-lg">
                    ROOM: {roomCode}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch max-w-4xl mx-auto w-full relative z-10">
                {/* My Side */}
                <Card className={cn(
                    "relative overflow-hidden transition-all duration-500 backdrop-blur-md border-white/5",
                    game.winner === user?.uid ? "ring-4 ring-green-500 shadow-2xl scale-105 bg-green-500/10" : "bg-black/40"
                )}>
                    {game.winner === user?.uid && (
                        <div className="absolute top-4 right-4 animate-bounce">
                            <Trophy className="h-8 w-8 text-yellow-500 fill-yellow-500" />
                        </div>
                    )}
                    <CardHeader className="text-center">
                        <CardTitle className="text-white font-black italic uppercase tracking-tighter">You</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center gap-8">
                        <div className="h-32 flex items-center justify-center">
                            {me?.choice ? (
                                <ChoiceIcon choice={me.choice} className="h-24 w-24 text-primary animate-in zoom-in duration-300" />
                            ) : (
                                <p className="text-white/40 italic">Making a choice...</p>
                            )}
                        </div>
                        
                        <div className="grid grid-cols-3 gap-2 w-full">
                            {choices.map((c) => (
                                <Button 
                                    key={c.id}
                                    variant={me?.choice === c.id ? 'default' : 'outline'}
                                    className="flex-col h-24 gap-2 rounded-2xl border-white/10"
                                    onClick={() => handleChoice(c.id)}
                                    disabled={game.status === 'finished' || !!me?.choice}
                                >
                                    <c.icon className="h-6 w-6" />
                                    <span className="text-[10px] uppercase font-black">{c.label}</span>
                                </Button>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Opponent Side */}
                <Card className={cn(
                    "relative overflow-hidden transition-all duration-500 bg-black/40 backdrop-blur-md border-white/5",
                    game.winner === opponent?.id ? "ring-4 ring-green-500 shadow-2xl scale-105 bg-green-500/10" : ""
                )}>
                    {game.winner === opponent?.id && (
                        <div className="absolute top-4 right-4 animate-bounce">
                            <Trophy className="h-8 w-8 text-yellow-500 fill-yellow-500" />
                        </div>
                    )}
                    <CardHeader className="text-center">
                        <CardTitle className="text-white font-black italic uppercase tracking-tighter">{opponent?.name || 'Waiting...'}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center justify-center h-full min-h-[300px]">
                        {!opponent ? (
                            <div className="text-center space-y-4">
                                <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
                                <p className="text-sm text-white/40">Share code {roomCode} with a friend!</p>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center gap-4">
                                <div className="h-32 flex items-center justify-center">
                                    {game.status === 'finished' ? (
                                        <ChoiceIcon choice={opponent.choice} className="h-24 w-24 text-primary animate-in zoom-in duration-300" />
                                    ) : opponent.choice ? (
                                        <div className="bg-primary/20 p-8 rounded-full animate-pulse">
                                            <div className="h-12 w-12 rounded-full border-4 border-primary border-dashed" />
                                        </div>
                                    ) : (
                                        <div className="text-white/40 text-center animate-pulse">
                                            Thinking...
                                        </div>
                                    )}
                                </div>
                                <p className="font-black text-sm uppercase tracking-widest text-primary">
                                    {opponent.choice ? "Ready!" : "Deciding..."}
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {game.status === 'finished' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-500">
                    <div className="bg-background p-12 rounded-3xl shadow-2xl text-center border-4 border-primary/20 animate-in zoom-in duration-300 scale-110">
                        <h2 className="text-6xl font-black italic uppercase tracking-tighter mb-4 text-primary">
                            {game.winner === 'draw' ? "IT'S A DRAW!" : (game.winner === user?.uid ? "YOU WIN!" : "YOU LOST!")}
                        </h2>
                        <p className="text-muted-foreground mb-8">Great match! Want to go again?</p>
                        <Button size="lg" className="px-12 h-16 text-xl rounded-full gap-2 shadow-xl" onClick={handlePlayAgain}>
                            <RefreshCcw className="h-6 w-6" /> Play Again
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}

function ChoiceIcon({ choice, className }: { choice: Choice, className?: string }) {
    if (choice === 'rock') return <Square className={className} />;
    if (choice === 'paper') return <Hand className={className} />;
    if (choice === 'scissors') return <Scissors className={className} />;
    return null;
}
