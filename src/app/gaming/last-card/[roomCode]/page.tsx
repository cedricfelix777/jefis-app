
'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { doc, onSnapshot, runTransaction, serverTimestamp, setDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card as CardContainer, CardContent } from '@/components/ui/card';
import { Loader2, ArrowLeft, Trophy, Zap, RotateCcw, UserCircle2, Layers, Hand, Settings2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Card as CardType, Suit, isPlayable, SUIT_LABELS, getBotMove, shuffle } from '@/lib/last-card-logic';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';

export default function LastCardGamePage({ params: paramsPromise }: { params: Promise<{ roomCode: string }> }) {
    const { roomCode } = React.use(paramsPromise);
    const searchParams = useSearchParams();
    const isLocal = searchParams.get('local') === 'true';
    
    const { firestore, user } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();

    const [game, setGame] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    
    // Jack Special Interaction
    const [isJackMenuOpen, setIsJackMenuOpen] = useState(false);
    const [pendingJackCard, setPendingJackCard] = useState<CardType | null>(null);

    const myId = useMemo(() => {
        if (user) return user.uid;
        if (typeof window !== 'undefined') {
            let gid = localStorage.getItem('lastcard_guest_id');
            if (!gid) {
                gid = 'guest-' + Date.now();
                localStorage.setItem('lastcard_guest_id', gid);
            }
            return gid;
        }
        return 'temp-id';
    }, [user]);

    const topCard = useMemo(() => game?.discardPile[game.discardPile.length - 1] as CardType, [game]);
    const myPlayer = useMemo(() => game?.players.find((p: any) => p.id === myId), [game, myId]);
    const isMyTurn = useMemo(() => game?.status === 'playing' && game.players[game.turnIndex].id === myId, [game, myId]);

    useEffect(() => {
        if (isLocal) {
            const localData = localStorage.getItem(`game_${roomCode}`);
            if (localData) setGame(JSON.parse(localData));
            else router.push('/gaming/last-card');
            setIsLoading(false);
            return;
        }

        if (!firestore || !roomCode) return;
        const unsubscribe = onSnapshot(doc(firestore, 'lastCardGames', roomCode), (doc) => {
            if (doc.exists()) setGame(doc.data());
            else router.push('/gaming/last-card');
            setIsLoading(false);
        });
        return () => unsubscribe();
    }, [firestore, roomCode, router, isLocal]);

    // Bot Turn Engine
    useEffect(() => {
        if (game?.status === 'playing' && game.players[game.turnIndex].isBot) {
            const botTimeout = setTimeout(() => handleBotTurn(), 1500);
            return () => clearTimeout(botTimeout);
        }
    }, [game?.turnIndex, game?.status]);

    const updateGameState = async (updatedGame: any) => {
        if (isLocal) {
            setGame(updatedGame);
            localStorage.setItem(`game_${roomCode}`, JSON.stringify(updatedGame));
            return;
        }
        if (!firestore) return;
        await setDoc(doc(firestore, 'lastCardGames', roomCode), updatedGame, { merge: true });
    };

    const handleBotTurn = async () => {
        if (!game) return;
        const bot = game.players[game.turnIndex];
        const move = getBotMove(bot.hand, topCard, game.currentSuit, game.penaltyStack);

        if (move) {
            // Logic for Jack if AI plays it
            if (move.rank === 'J') {
                const choice = Math.random() > 0.5 ? 'self' : 'force';
                if (choice === 'self' && bot.hand.length > 1) {
                    const extraCard = bot.hand.find(c => c.id !== move.id);
                    await handlePlayCard(move, bot.id, extraCard);
                } else {
                    await handlePlayCard(move, bot.id, null, true);
                }
            } else {
                await handlePlayCard(move, bot.id);
            }
        } else {
            await handleDrawCard(bot.id);
        }
    };

    const handlePlayCard = async (card: CardType, playerId: string, extraCard: CardType | null = null, forceNext: boolean = false) => {
        const performPlay = (g: any) => {
            if (g.players[g.turnIndex].id !== playerId) return g;

            const player = g.players.find((p: any) => p.id === playerId);
            player.hand = player.hand.filter((c: CardType) => c.id !== card.id);
            g.discardPile.push(card);
            g.currentSuit = card.suit;

            let nextIdxOffset = 1;

            // Rule 2: Pick 2 (Stackable)
            if (card.rank === '2') g.penaltyStack += 2;
            
            // Rule 6: Joker (Pick 5)
            if (card.rank === 'Joker') g.penaltyStack += 5;

            // Rule 3: Skip (Stackable logic - skipping next player)
            if (card.rank === '7') nextIdxOffset = 2;

            // Rule 4: Reverse
            if (card.rank === '8') g.direction *= -1;

            // Rule 5: Jack Logic
            if (card.rank === 'J') {
                if (extraCard) {
                    player.hand = player.hand.filter((c: CardType) => c.id !== extraCard.id);
                    g.discardPile.push(extraCard);
                    g.currentSuit = extraCard.suit;
                } else if (forceNext) {
                    // Logic to handle forcing will be resolved at start of next player's turn or handled by AI
                }
            }

            if (player.hand.length === 0) {
                g.status = 'finished';
                g.winner = { id: player.id, name: player.name };
            } else {
                g.turnIndex = (g.turnIndex + (nextIdxOffset * g.direction) + g.players.length) % g.players.length;
            }

            return g;
        };

        const updated = performPlay(JSON.parse(JSON.stringify(game)));
        await updateGameState(updated);
    };

    const handleDrawCard = async (playerId: string) => {
        const performDraw = (g: any) => {
            if (g.players[g.turnIndex].id !== playerId) return g;
            const player = g.players.find((p: any) => p.id === playerId);

            const drawCount = g.penaltyStack > 0 ? g.penaltyStack : 1;
            const newCards = g.drawPile.splice(0, drawCount);
            player.hand.push(...newCards);
            
            // If drawn 1 and it's playable, the player can choose. 
            // For simplicity in this engine, drawing ends turn if penalty was active.
            g.penaltyStack = 0;
            g.turnIndex = (g.turnIndex + g.direction + g.players.length) % g.players.length;
            return g;
        };

        const updated = performDraw(JSON.parse(JSON.stringify(game)));
        await updateGameState(updated);
    };

    if (isLoading) return <div className="h-screen flex items-center justify-center bg-green-950"><Loader2 className="animate-spin text-white h-12 w-12" /></div>;
    if (!game) return null;

    return (
        <div className="min-h-screen bg-green-900 text-white flex flex-col p-4 pb-32 overflow-hidden relative select-none">
            {/* HUD */}
            <header className="flex items-center justify-between py-2 border-b border-white/10 z-20">
                <Button variant="ghost" onClick={() => router.back()} className="text-white"><ArrowLeft className="mr-2 h-4" /> Quit</Button>
                <div className="text-center">
                    <h2 className="text-xl font-black italic tracking-tighter text-yellow-400">LAST CARD</h2>
                    <p className="text-[10px] opacity-60">ROOM: {roomCode}</p>
                </div>
                <div className="bg-black/20 px-3 py-1 rounded-full flex items-center gap-2">
                    <Zap className={cn("h-4 w-4", game.penaltyStack > 0 ? "text-red-500 animate-bounce" : "text-blue-400")} />
                    <span className="font-mono font-bold text-sm">+{game.penaltyStack}</span>
                </div>
            </header>

            {/* Table Area */}
            <div className="flex-1 relative flex flex-col items-center justify-center gap-12">
                {/* Opponents */}
                <div className="flex gap-6 flex-wrap justify-center w-full">
                    {game.players.map((p: any, idx: number) => {
                        if (p.id === myId) return null;
                        const isCurrent = game.turnIndex === idx;
                        return (
                            <div key={p.id} className="flex flex-col items-center gap-2">
                                <Avatar className={cn("h-16 w-16 border-4 transition-all", isCurrent ? "border-yellow-400 scale-110 shadow-lg" : "border-white/10")}>
                                    <AvatarImage src={p.avatar} />
                                    <AvatarFallback><UserCircle2/></AvatarFallback>
                                </Avatar>
                                <div className="bg-primary px-2 rounded-full text-[10px] font-black">{p.hand.length} Cards</div>
                                <p className="text-[10px] font-bold uppercase truncate max-w-[80px]">{p.name}</p>
                            </div>
                        );
                    })}
                </div>

                {/* Deck & Discard */}
                <div className="flex items-center gap-10 z-10">
                    <button 
                        onClick={() => isMyTurn && handleDrawCard(myId)}
                        disabled={!isMyTurn}
                        className={cn("w-24 h-36 rounded-xl border-4 border-white/20 bg-green-800 flex flex-col items-center justify-center transition-transform active:scale-95 shadow-2xl", isMyTurn && "ring-4 ring-blue-400 cursor-pointer")}
                    >
                        <Layers className="h-10 w-10 opacity-20" />
                        <span className="text-[10px] font-black uppercase mt-2">Draw Pile</span>
                        <span className="text-xs font-mono opacity-50 mt-1">{game.drawPile.length}</span>
                    </button>

                    <div className="relative group">
                        <div className="absolute -inset-4 bg-yellow-400/10 blur-2xl rounded-full animate-pulse" />
                        <CardUI card={topCard} size="lg" />
                        <div className="absolute -top-4 -right-4 bg-black/60 px-3 py-1 rounded-full border border-white/20">
                            <span className="text-[10px] font-black uppercase text-yellow-400">{SUIT_LABELS[game.currentSuit]}</span>
                        </div>
                    </div>
                </div>

                {/* Play Direction Indicator */}
                <div className={cn("absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-5 transition-transform duration-1000", game.direction === 1 ? "rotate-0" : "rotate-180")}>
                    <RotateCcw className="h-64 w-64 animate-spin" style={{ animationDuration: '20s' }} />
                </div>
            </div>

            {/* Private Player Hand */}
            <div className={cn("fixed bottom-0 left-0 right-0 p-4 transition-all duration-500 z-30 pb-10 border-t border-white/10", isMyTurn ? "bg-black/80 backdrop-blur-xl" : "bg-black/40 grayscale-[0.5]")}>
                <div className="max-w-4xl mx-auto">
                    <div className="flex items-center justify-between mb-4 px-2">
                        <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Your Hand ({myPlayer?.hand.length} cards)</p>
                        {isMyTurn && <span className="text-[10px] font-black text-yellow-400 animate-pulse">YOUR TURN TO MOVE</span>}
                    </div>
                    
                    <div className="flex gap-2 overflow-x-auto w-full pb-4 scrollbar-hide px-2">
                        {myPlayer?.hand.map((c: CardType) => {
                            const playable = isMyTurn && isPlayable(c, topCard, game.currentSuit, game.penaltyStack);
                            return (
                                <button 
                                    key={c.id} 
                                    onClick={() => {
                                        if (!playable) return;
                                        if (c.rank === 'J') {
                                            setPendingJackCard(c);
                                            setIsJackMenuOpen(true);
                                        } else {
                                            handlePlayCard(c, myId);
                                        }
                                    }}
                                    className={cn(
                                        "transition-all duration-300 hover:-translate-y-6 shrink-0",
                                        !playable && "opacity-40 scale-90",
                                        playable && "ring-4 ring-yellow-400 ring-offset-4 ring-offset-black rounded-xl z-10 scale-105 shadow-2xl"
                                    )}
                                >
                                    <CardUI card={c} />
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Jack Special Choice Modal */}
            <Dialog open={isJackMenuOpen} onOpenChange={setIsJackMenuOpen}>
                <DialogContent className="max-w-xs bg-green-950 border-white/20 text-white">
                    <DialogHeader><DialogTitle className="text-center italic font-black uppercase">Jack Ability</DialogTitle></DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="p-4 border-2 border-dashed border-white/10 rounded-2xl space-y-4">
                            <p className="text-xs text-center opacity-60">Choose your move:</p>
                            <Button className="w-full h-14 rounded-xl font-bold" onClick={() => setIsJackMenuOpen(false)}>
                                Close Menu
                            </Button>
                        </div>
                        <div className="grid grid-cols-1 gap-3">
                            {myPlayer?.hand.filter(c => c.id !== pendingJackCard?.id).length > 0 && (
                                <div className="space-y-2">
                                    <p className="text-[10px] font-black uppercase text-center text-yellow-400">Play Free Card Above</p>
                                    <div className="flex gap-2 overflow-x-auto p-2">
                                        {myPlayer?.hand.filter(c => c.id !== pendingJackCard?.id).map(c => (
                                            <button key={c.id} onClick={() => { handlePlayCard(pendingJackCard!, myId, c); setIsJackMenuOpen(false); }} className="shrink-0 scale-75 hover:scale-90 transition-transform">
                                                <CardUI card={c} />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                            <Button variant="outline" className="h-12 border-red-500/50 text-red-400" onClick={() => { handlePlayCard(pendingJackCard!, myId, null, true); setIsJackMenuOpen(false); }}>
                                Force Next Player
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Victory Overlay */}
            {game.status === 'finished' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md animate-in fade-in duration-1000">
                    <div className="text-center space-y-8 p-12">
                        <Trophy className="h-32 w-32 text-yellow-400 mx-auto animate-bounce" />
                        <h2 className="text-6xl font-black italic uppercase tracking-tighter text-white">VICTORY</h2>
                        <p className="text-xl font-bold text-yellow-400 uppercase tracking-[0.3em]">{game.winner.name} CONQUERED THE DECK!</p>
                        <Button size="lg" className="px-12 h-16 text-xl rounded-full bg-white text-green-900 hover:bg-yellow-400 font-black" onClick={() => router.push('/gaming/last-card')}>
                            Lobby Hub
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
            <div className={cn("w-full px-2 flex justify-start font-black", size === 'lg' ? "text-2xl" : "text-sm")}>{card.rank === 'Joker' ? 'JK' : card.rank}</div>
            <div className={cn(size === 'lg' ? "text-5xl" : "text-2xl")}>{suitIcon}</div>
            <div className={cn("w-full px-2 flex justify-end font-black rotate-180", size === 'lg' ? "text-2xl" : "text-sm")}>{card.rank === 'Joker' ? 'JK' : card.rank}</div>
        </div>
    );
}
