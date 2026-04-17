
'use client';

import React, { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { doc, onSnapshot, runTransaction, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, ArrowLeft, Trophy, RefreshCcw, BellRing, UserCircle2, Zap, RotateCcw, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Card as CardType, Suit, isPlayable, SUIT_LABELS, getBotMove, shuffle } from '@/lib/last-card-logic';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function LastCardGamePage({ params }: { params: Promise<{ roomCode: string }> }) {
    const { roomCode } = React.use(params);
    const { firestore, user } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();

    const [game, setGame] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isWildPicking, setIsWildPicking] = useState(false);
    const [wildRank, setWildRank] = useState<any>(null);
    const [lastCardPenaltyTimer, setLastCardPenaltyTimer] = useState<NodeJS.Timeout | null>(null);

    const isMyTurn = useMemo(() => {
        if (!game || !user) return false;
        return game.players[game.turnIndex].id === user.uid;
    }, [game, user]);

    const topCard = useMemo(() => game?.discardPile[game.discardPile.length - 1] as CardType, [game]);
    const myPlayer = useMemo(() => game?.players.find((p: any) => p.id === user?.uid), [game, user]);

    useEffect(() => {
        if (!firestore || !roomCode) return;
        const unsubscribe = onSnapshot(doc(firestore, 'lastCardGames', roomCode), (doc) => {
            if (doc.exists()) {
                setGame(doc.data());
            } else {
                router.push('/gaming/last-card');
            }
            setIsLoading(false);
        });
        return () => unsubscribe();
    }, [firestore, roomCode, router]);

    // Bot Logic
    useEffect(() => {
        if (game?.status === 'playing' && game.players[game.turnIndex].isBot) {
            const botTimeout = setTimeout(() => {
                handleBotTurn();
            }, 1500);
            return () => clearTimeout(botTimeout);
        }
    }, [game?.turnIndex, game?.status]);

    const handleBotTurn = async () => {
        if (!firestore) return;
        const bot = game.players[game.turnIndex];
        const move = getBotMove(bot.hand, topCard, game.currentSuit, game.penaltyStack);

        if (move) {
            await handlePlayCard(move, bot.id, 'H'); // Bots pick Hearts by default for simplicity
        } else {
            await handleDrawCard(bot.id);
        }
    };

    const handlePlayCard = async (card: CardType, playerId: string, wildSuit: Suit = 'H') => {
        if (!firestore) return;
        try {
            await runTransaction(firestore, async (transaction) => {
                const gameRef = doc(firestore, 'lastCardGames', roomCode);
                const gSnap = await transaction.get(gameRef);
                if (!gSnap.exists()) return;
                const g = gSnap.data();

                const player = g.players.find((p: any) => p.id === playerId);
                const isSpecial = ['2', 'J', '7', '8', 'Joker'].includes(card.rank);
                
                // Finish rule check
                if (player.hand.length === 1 && isSpecial) {
                    throw new Error("CANNOT_FINISH_ON_ACTION");
                }

                // Update Hand
                player.hand = player.hand.filter((c: CardType) => c.id !== card.id);

                // Update Pile
                g.discardPile.push(card);
                g.currentSuit = (card.rank === 'J' || card.rank === 'Joker') ? wildSuit : card.suit;

                // Action Logic
                let skipNext = false;
                if (card.rank === '7') skipNext = true;
                if (card.rank === '8') g.direction *= -1;
                if (card.rank === '2') g.penaltyStack += 2;
                if (card.rank === 'Joker') g.penaltyStack += 5;

                // Turn Advancement
                if (player.hand.length === 0) {
                    g.status = 'finished';
                    g.winner = player;
                } else {
                    let nextIdx = (g.turnIndex + g.direction + g.players.length) % g.players.length;
                    if (skipNext) {
                        nextIdx = (nextIdx + g.direction + g.players.length) % g.players.length;
                    }
                    g.turnIndex = nextIdx;
                }

                // Last Card Flagging
                if (player.hand.length === 1) {
                    g.lastCardClaimed[playerId] = { timestamp: Date.now(), caught: false };
                }

                transaction.update(gameRef, g);
            });
        } catch (e: any) {
            if (e.message === "CANNOT_FINISH_ON_ACTION") {
                toast({ variant: 'destructive', title: 'Action Card Rule', description: 'You cannot finish the game with an action card! Draw 1 and continue.' });
                handleDrawCard(playerId);
            }
        }
    };

    const handleDrawCard = async (playerId: string) => {
        if (!firestore) return;
        await runTransaction(firestore, async (transaction) => {
            const gameRef = doc(firestore, 'lastCardGames', roomCode);
            const gSnap = await transaction.get(gameRef);
            if (!gSnap.exists()) return;
            const g = gSnap.data();

            const player = g.players.find((p: any) => p.id === playerId);
            
            // Replenish draw pile if empty
            if (g.drawPile.length === 0) {
                const top = g.discardPile.pop();
                g.drawPile = shuffle(g.discardPile);
                g.discardPile = [top];
            }

            const drawCount = g.penaltyStack > 0 ? g.penaltyStack : 1;
            const newCards = g.drawPile.splice(0, drawCount);
            player.hand.push(...newCards);
            g.penaltyStack = 0;

            // Turn moves to next unless penalty was applied
            g.turnIndex = (g.turnIndex + g.direction + g.players.length) % g.players.length;

            transaction.update(gameRef, g);
        });
    };

    const handleClaimLastCard = async () => {
        if (!firestore || !user || !game) return;
        const gameRef = doc(firestore, 'lastCardGames', roomCode);
        const updated = { ...game };
        updated.lastCardClaimed[user.uid].claimed = true;
        await runTransaction(firestore, async (t) => t.update(gameRef, updated));
        toast({ title: "Safe!", description: "You claimed your last card." });
    };

    const handleCatchPlayer = async (targetId: string) => {
        if (!firestore) return;
        await runTransaction(firestore, async (transaction) => {
            const gameRef = doc(firestore, 'lastCardGames', roomCode);
            const gSnap = await transaction.get(gameRef);
            const g = gSnap.data();
            
            const p = g.players.find((p: any) => p.id === targetId);
            const status = g.lastCardClaimed[targetId];
            
            if (status && !status.claimed && Date.now() - status.timestamp > 3000) {
                 const penalty = g.drawPile.splice(0, 2);
                 p.hand.push(...penalty);
                 delete g.lastCardClaimed[targetId];
                 transaction.update(gameRef, g);
            }
        });
        toast({ title: "Caught!", description: "They forgot to say Last Card! +2 penalty." });
    };

    if (isLoading) return <div className="h-screen flex items-center justify-center bg-green-950"><Loader2 className="animate-spin text-white h-12 w-12" /></div>;

    return (
        <div className="min-h-screen bg-green-900 text-white flex flex-col p-4 pb-24 overflow-hidden select-none">
            {/* Header */}
            <header className="flex items-center justify-between py-2 border-b border-white/10 mb-8">
                <Button variant="ghost" onClick={() => router.back()} className="text-white hover:bg-white/10">
                    <ArrowLeft className="mr-2 h-4" /> Quit
                </Button>
                <div className="text-center">
                    <h2 className="text-xl font-black italic uppercase tracking-tighter text-yellow-400">LAST CARD</h2>
                    <p className="text-[10px] font-bold opacity-60 uppercase">Room: {roomCode}</p>
                </div>
                <div className="bg-black/20 px-3 py-1 rounded-full flex items-center gap-2">
                    <Zap className={cn("h-4 w-4", game.penaltyStack > 0 ? "text-red-500 animate-bounce" : "text-blue-400")} />
                    <span className="font-mono font-bold text-sm">Stack: {game.penaltyStack}</span>
                </div>
            </header>

            {/* Players Table */}
            <div className="flex-1 relative flex flex-col items-center justify-center gap-12">
                {/* Opponents */}
                <div className="flex gap-4 flex-wrap justify-center w-full">
                    {game.players.map((p: any, idx: number) => {
                        if (p.id === user?.uid) return null;
                        const isCurrent = game.turnIndex === idx;
                        const needsToClaim = game.lastCardClaimed[p.id] && !game.lastCardClaimed[p.id].claimed;
                        return (
                            <div key={p.id} className="relative flex flex-col items-center group">
                                <Avatar className={cn(
                                    "h-16 w-16 border-4 transition-all duration-300",
                                    isCurrent ? "border-yellow-400 scale-110 shadow-[0_0_20px_rgba(250,204,21,0.5)]" : "border-white/20"
                                )}>
                                    <AvatarImage src={p.avatar} />
                                    <AvatarFallback><UserCircle2/></AvatarFallback>
                                </Avatar>
                                <div className="absolute -top-2 -right-2 bg-primary px-2 py-0.5 rounded-full text-[10px] font-black">
                                    {p.hand.length}
                                </div>
                                <p className="text-[10px] font-bold mt-2 uppercase">{p.name}</p>
                                
                                {needsToClaim && (
                                    <Button size="sm" variant="destructive" className="absolute -bottom-8 h-6 text-[8px] uppercase font-black px-2 animate-pulse" onClick={() => handleCatchPlayer(p.id)}>
                                        CATCH!
                                    </Button>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Center Pile */}
                <div className="flex items-center gap-8">
                    {/* Draw Pile */}
                    <button 
                        onClick={() => isMyTurn && handleDrawCard(user!.uid)}
                        className={cn(
                            "w-24 h-36 rounded-xl border-4 border-white/20 bg-green-800 flex flex-col items-center justify-center transition-all active:scale-95 shadow-2xl relative",
                            isMyTurn && "ring-4 ring-blue-500/50 hover:bg-green-700"
                        )}
                    >
                        <Layers className="h-10 w-10 opacity-20" />
                        <span className="text-[10px] font-black uppercase mt-2">Draw</span>
                        <span className="absolute bottom-2 font-mono text-xs opacity-50">{game.drawPile.length}</span>
                    </button>

                    {/* Discard Pile */}
                    <div className="relative group">
                        <div className="absolute -inset-4 bg-yellow-400/20 blur-xl rounded-full animate-pulse opacity-0 group-hover:opacity-100 transition-opacity" />
                        <CardUI card={topCard} size="lg" />
                        <div className="absolute -top-4 -right-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/20">
                            <span className="text-[10px] font-black uppercase text-yellow-400">{SUIT_LABELS[game.currentSuit]}</span>
                        </div>
                    </div>
                </div>

                {/* Direction Indicator */}
                <div className={cn(
                    "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-20",
                    game.direction === 1 ? "animate-spin" : "animate-spin reverse"
                )} style={{ animationDuration: '10s' }}>
                    <RotateCcw className="h-48 w-48" />
                </div>
            </div>

            {/* My Hand */}
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-black/40 backdrop-blur-xl border-t border-white/10 flex flex-col items-center gap-4">
                <div className="flex gap-2 overflow-x-auto w-full pb-4 scrollbar-hide px-8">
                    {myPlayer?.hand.map((c: CardType) => {
                        const playable = isMyTurn && isPlayable(c, topCard, game.currentSuit, game.penaltyStack);
                        return (
                            <button 
                                key={c.id} 
                                onClick={() => {
                                    if (playable) {
                                        if (c.rank === 'J' || c.rank === 'Joker') {
                                            setWildRank(c);
                                            setIsWildPicking(true);
                                        } else {
                                            handlePlayCard(c, user!.uid);
                                        }
                                    }
                                }}
                                className={cn(
                                    "transition-all duration-300 hover:-translate-y-4 shrink-0",
                                    !playable && "opacity-40 grayscale-[0.5] scale-90",
                                    playable && "ring-4 ring-yellow-400 ring-offset-4 ring-offset-black rounded-xl z-10"
                                )}
                            >
                                <CardUI card={c} />
                            </button>
                        );
                    })}
                </div>

                {/* Controls Area */}
                <div className="flex gap-4 w-full max-w-md">
                    {game.lastCardClaimed[user?.uid || ''] && !game.lastCardClaimed[user?.uid || ''].claimed && (
                        <Button className="flex-1 h-14 rounded-full text-lg font-black italic tracking-tighter bg-yellow-400 text-black hover:bg-yellow-300 animate-bounce shadow-xl" onClick={handleClaimLastCard}>
                            LAST CARD!
                        </Button>
                    )}
                    {isMyTurn && (
                        <div className="bg-blue-500/20 px-6 py-2 rounded-full border border-blue-500/50 flex items-center justify-center w-full animate-in slide-in-from-bottom duration-500">
                             <span className="font-black italic uppercase text-blue-400 text-sm tracking-widest">Your Turn</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Wild Suit Picker */}
            <Dialog open={isWildPicking} onOpenChange={setIsWildPicking}>
                <DialogContent className="bg-green-950 border-white/20 text-white max-w-xs">
                    <DialogHeader><DialogTitle className="text-center italic font-black">PICK A SUIT</DialogTitle></DialogHeader>
                    <div className="grid grid-cols-2 gap-4 p-4">
                        {(['H', 'D', 'C', 'S'] as Suit[]).map(s => (
                            <Button 
                                key={s} 
                                variant="outline" 
                                className="h-20 text-2xl"
                                onClick={() => {
                                    handlePlayCard(wildRank, user!.uid, s);
                                    setIsWildPicking(false);
                                }}
                            >
                                {s === 'H' ? '❤️' : s === 'D' ? '💎' : s === 'C' ? '☘️' : '♠️'}
                            </Button>
                        ))}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Winner Overlay */}
            {game.status === 'finished' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md animate-in fade-in duration-1000">
                    <div className="text-center space-y-8 p-12 bg-green-800 rounded-[3rem] border-4 border-yellow-400 shadow-2xl scale-110">
                        <Trophy className="h-32 w-32 text-yellow-400 mx-auto animate-bounce" />
                        <div>
                            <h2 className="text-6xl font-black italic uppercase tracking-tighter text-white">VICTORY</h2>
                            <p className="text-yellow-400 font-bold uppercase tracking-widest mt-2">{game.winner.name} won the round!</p>
                        </div>
                        <Button size="lg" className="px-12 h-16 text-xl rounded-full bg-white text-green-900 hover:bg-yellow-400 font-black" onClick={() => router.push('/gaming/last-card')}>
                            Exit to Lobby
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}

function CardUI({ card, size = 'md' }: { card: CardType, size?: 'md' | 'lg' }) {
    const isRed = card.suit === 'H' || card.suit === 'D';
    const suitIcon = card.suit === 'H' ? '❤️' : card.suit === 'D' ? '💎' : card.suit === 'C' ? '☘️' : card.suit === 'S' ? '♠️' : '✨';
    
    return (
        <div className={cn(
            "bg-white rounded-xl shadow-xl flex flex-col items-center justify-between py-2 border-2",
            size === 'lg' ? "w-28 h-40" : "w-16 h-24",
            isRed ? "text-red-600 border-red-100" : "text-slate-900 border-slate-100"
        )}>
            <div className={cn("w-full px-2 flex justify-start font-black", size === 'lg' ? "text-2xl" : "text-sm")}>{card.rank}</div>
            <div className={cn(size === 'lg' ? "text-5xl" : "text-2xl")}>{suitIcon}</div>
            <div className={cn("w-full px-2 flex justify-end font-black rotate-180", size === 'lg' ? "text-2xl" : "text-sm")}>{card.rank}</div>
        </div>
    );
}
