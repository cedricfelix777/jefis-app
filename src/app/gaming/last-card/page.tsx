'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card as CardContainer, CardContent } from '@/components/ui/card';
import { 
    Loader2, 
    ArrowLeft, 
    Zap, 
    RotateCcw, 
    Trophy, 
    AlertCircle, 
    Layers, 
    ArrowRight,
    Hand
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { 
    Card, 
    Suit, 
    Rank, 
    createDeck, 
    shuffle, 
    isPlayable, 
    SUIT_SYMBOLS, 
    SUIT_LABELS 
} from '@/lib/last-card-logic';
import { useToast } from '@/hooks/use-toast';

type GameLog = {
    id: string;
    message: string;
    type: 'player' | 'ai' | 'system';
};

type PlayerState = {
    id: string;
    name: string;
    hand: Card[];
    isBot: boolean;
    isSkipped: boolean;
    calledLastCard: boolean;
};

export default function LastCardGame() {
    const router = useRouter();
    const { toast } = useToast();

    // Game State
    const [players, setPlayers] = useState<PlayerState[]>([]);
    const [drawPile, setDrawPile] = useState<Card[]>([]);
    const [discardPile, setDiscardPile] = useState<Card[]>([]);
    const [turnIndex, setTurnIndex] = useState(0);
    const [direction, setDirection] = useState<1 | -1>(1); // 1: CW, -1: CCW
    const [activeSuit, setActiveSuit] = useState<Suit>('S');
    const [penaltyStack, setPenaltyStack] = useState(0);
    const [logs, setLogs] = useState<GameLog[]>([]);
    const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
    const [showSuitPicker, setShowSuitPicker] = useState(false);
    const [status, setStatus] = useState<'lobby' | 'playing' | 'finished'>('lobby');
    const [winner, setWinner] = useState<PlayerState | null>(null);
    const [catchButtonVisible, setCatchButtonVisible] = useState(false);
    const [penaltyBanner, setPenaltyBanner] = useState<string | null>(null);

    const currentPlayer = players[turnIndex];
    const topCard = discardPile[discardPile.length - 1];

    // SECTION Helpers
    const addLog = (message: string, type: GameLog['type']) => {
        setLogs(prev => [{ id: Math.random().toString(36), message, type }, ...prev].slice(0, 5));
    };

    const nextTurn = (skipCount = 1) => {
        setTurnIndex(prev => (prev + (skipCount * direction) + players.length) % players.length);
    };

    const initGame = () => {
        const deck = createDeck();
        
        // Find normal starter card
        let starterIdx = deck.findIndex(c => !['Joker', 'J', '2', '8', '7'].includes(c.rank));
        if (starterIdx === -1) starterIdx = 0;
        const starter = deck.splice(starterIdx, 1)[0];

        const initialPlayers: PlayerState[] = [
            { id: 'player', name: 'You', hand: deck.splice(0, 5), isBot: false, isSkipped: false, calledLastCard: false },
            { id: 'ai1', name: 'Estel AI 1', hand: deck.splice(0, 5), isBot: true, isSkipped: false, calledLastCard: false },
            { id: 'ai2', name: 'Estel AI 2', hand: deck.splice(0, 5), isBot: true, isSkipped: false, calledLastCard: false }
        ];

        setPlayers(initialPlayers);
        setDrawPile(deck);
        setDiscardPile([starter]);
        setActiveSuit(starter.suit);
        setTurnIndex(0);
        setDirection(1);
        setPenaltyStack(0);
        setLogs([]);
        setSelectedCardId(null);
        setStatus('playing');
        setWinner(null);
        addLog("Game started! Good luck.", 'system');
    };

    const handleDraw = (playerId: string) => {
        if (status !== 'playing') return;
        const pIdx = players.findIndex(p => p.id === playerId);
        if (pIdx !== turnIndex) return;

        const drawCount = penaltyStack > 0 ? penaltyStack : 1;
        const newCards = [...drawPile].splice(0, drawCount);
        
        if (newCards.length === 0) {
            addLog("Deck empty! Reshuffling...", 'system');
            const newDeck = shuffle(discardPile.slice(0, -1));
            setDrawPile(newDeck);
            setDiscardPile([topCard]);
            return;
        }

        const updatedPlayers = [...players];
        updatedPlayers[pIdx].hand.push(...newCards);
        updatedPlayers[pIdx].calledLastCard = false;
        
        setPlayers(updatedPlayers);
        setDrawPile(prev => prev.slice(drawCount));
        setPenaltyStack(0);
        setPenaltyBanner(null);
        
        addLog(`${updatedPlayers[pIdx].name} drew ${drawCount} card${drawCount > 1 ? 's' : ''}`, updatedPlayers[pIdx].isBot ? 'ai' : 'player');
        nextTurn();
    };

    const playCard = (playerId: string, card: Card) => {
        const pIdx = players.findIndex(p => p.id === playerId);
        const player = players[pIdx];

        const updatedPlayers = [...players];
        updatedPlayers[pIdx].hand = player.hand.filter(c => c.id !== card.id);
        
        setDiscardPile(prev => [...prev, card]);
        setActiveSuit(card.suit);
        setPlayers(updatedPlayers);
        setSelectedCardId(null);

        addLog(`${player.name} played ${card.rank} of ${SUIT_LABELS[card.suit]}`, player.isBot ? 'ai' : 'player');

        // Logic Processing
        let skip = 1;

        if (card.rank === '2') {
            setPenaltyStack(prev => prev + 2);
            setPenaltyBanner("Next player picks 2");
        } else if (card.rank === 'Joker') {
            setPenaltyStack(5);
            setPenaltyBanner("Next player picks 5!");
        } else if (card.rank === '7') {
            skip = 2;
            const targetIdx = (pIdx + direction + players.length) % players.length;
            updatedPlayers[targetIdx].isSkipped = true;
            setTimeout(() => {
                const resetPlayers = [...players];
                resetPlayers[targetIdx].isSkipped = false;
                setPlayers(resetPlayers);
            }, 2000);
        } else if (card.rank === '8') {
            setDirection(prev => (prev === 1 ? -1 : 1) as 1 | -1);
            if (!player.isBot) setShowSuitPicker(true);
            else {
                const suits: Suit[] = ['H', 'D', 'C', 'S'];
                setActiveSuit(suits[Math.floor(Math.random() * 4)]);
            }
        }

        if (updatedPlayers[pIdx].hand.length === 0) {
            setStatus('finished');
            setWinner(updatedPlayers[pIdx]);
            return;
        }

        if (!showSuitPicker || player.isBot) nextTurn(skip);
    };

    // AI Turn Engine
    useEffect(() => {
        if (status === 'playing' && currentPlayer?.isBot) {
            const botTimeout = setTimeout(() => {
                const playableCards = currentPlayer.hand.filter(c => isPlayable(c, topCard, activeSuit, penaltyStack));
                
                if (playableCards.length > 0) {
                    const chosen = playableCards[Math.floor(Math.random() * playableCards.length)];
                    
                    // AI "Last Card" Chance
                    if (currentPlayer.hand.length === 2) {
                        if (Math.random() > 0.3) {
                            const up = [...players];
                            up[turnIndex].calledLastCard = true;
                            setPlayers(up);
                        } else {
                            setCatchButtonVisible(true);
                            setTimeout(() => setCatchButtonVisible(false), 4000);
                        }
                    }

                    playCard(currentPlayer.id, chosen);
                } else {
                    handleDraw(currentPlayer.id);
                }
            }, 1500);
            return () => clearTimeout(botTimeout);
        }
    }, [turnIndex, status, topCard, activeSuit, penaltyStack]);

    if (status === 'lobby') {
        return (
            <div className="container max-w-2xl mx-auto py-24 text-center">
                <Button variant="ghost" onClick={() => router.push('/gaming')} className="mb-8">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Gaming Zone
                </Button>
                <div className="bg-primary/10 p-8 rounded-[3rem] inline-block mb-8">
                    <Layers className="h-20 w-20 text-primary animate-pulse" />
                </div>
                <h1 className="text-6xl font-black italic uppercase tracking-tighter text-primary mb-4">Last Card</h1>
                <p className="text-muted-foreground mb-12 max-w-md mx-auto">Master the deck. Stack penalties, reverse fate, and be the first to clear your hand.</p>
                <Button size="lg" className="h-20 px-16 text-2xl rounded-3xl font-black uppercase tracking-widest shadow-2xl" onClick={initGame}>
                    Start Solo Battle
                </Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 text-white flex flex-col p-4 pb-32 gap-6 select-none overflow-hidden">
            {/* SECTION 1 — Opponents zone */}
            <div className="grid grid-cols-2 gap-4 h-40 pt-4 relative">
                {players.filter(p => p.isBot).map((bot, i) => {
                    const isCurrent = players[turnIndex].id === bot.id;
                    return (
                        <div key={bot.id} className={cn(
                            "flex flex-col items-center justify-center p-4 rounded-[2rem] transition-all relative overflow-hidden",
                            isCurrent ? "bg-amber-500/10 ring-2 ring-amber-500/50" : "bg-white/5",
                            bot.isSkipped && "grayscale opacity-50"
                        )}>
                            {bot.isSkipped && (
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center z-10">
                                    <Badge variant="secondary" className="bg-slate-700 text-white uppercase font-black">Skipped</Badge>
                                </div>
                            )}
                            <p className="text-xs font-black uppercase tracking-widest mb-3 opacity-60">{bot.name}</p>
                            <div className="flex -space-x-3 mb-3">
                                {bot.hand.map((_, idx) => (
                                    <div key={idx} className="w-8 h-12 rounded-md bg-blue-900 border border-blue-400 shadow-xl" />
                                ))}
                            </div>
                            <Badge variant={isCurrent ? "default" : "outline"} className={cn(
                                "rounded-full px-4 h-6 text-[10px] font-black uppercase",
                                isCurrent ? "bg-amber-500 text-black animate-pulse" : "border-white/20"
                            )}>
                                {isCurrent ? "Thinking..." : `${bot.hand.length} cards`}
                            </Badge>
                        </div>
                    );
                })}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-12 w-px bg-white/10" />
            </div>

            {/* SECTION 2 — Play log strip */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {logs.map((log, i) => (
                    <div key={log.id} className={cn(
                        "px-4 py-1.5 rounded-full text-[10px] font-bold whitespace-nowrap border transition-all",
                        i === 0 ? "bg-blue-600 border-blue-400 scale-105" : "bg-white/5 border-white/10 opacity-60"
                    )}>
                        {log.message}
                    </div>
                ))}
            </div>

            {/* SECTION 3 — Center table */}
            <div className="flex-1 flex items-center justify-between gap-4 px-4 py-8">
                {/* LEFT: Draw pile */}
                <div className="flex flex-col items-center gap-2">
                    <span className="text-[10px] font-mono text-muted-foreground uppercase">{drawPile.length} left</span>
                    <button 
                        onClick={() => !currentPlayer.isBot && handleDraw(currentPlayer.id)}
                        disabled={currentPlayer.isBot || players[turnIndex].hand.some(c => isPlayable(c, topCard, activeSuit, penaltyStack))}
                        className="group relative"
                    >
                        <div className="w-20 h-32 rounded-xl bg-blue-900 border-4 border-blue-400 shadow-2xl flex flex-col items-center justify-center p-2 text-center transition-transform active:scale-95 group-disabled:opacity-50 group-disabled:grayscale">
                            <Layers className="h-8 w-8 opacity-20 mb-2" />
                            <span className="text-[8px] font-black uppercase leading-tight">Draw / tap to pick</span>
                        </div>
                    </button>
                </div>

                {/* MIDDLE: Game info */}
                <div className="flex flex-col items-center gap-4 text-center">
                    {penaltyBanner && (
                        <div className="bg-red-600 px-4 py-1 rounded-full animate-bounce">
                            <span className="text-[10px] font-black uppercase italic">{penaltyBanner}</span>
                        </div>
                    )}
                    <Badge className={cn(
                        "h-8 px-6 rounded-full text-xs font-black uppercase tracking-widest italic",
                        turnIndex === 0 ? "bg-green-500 text-black" : "bg-amber-500 text-black"
                    )}>
                        {turnIndex === 0 ? "Your Turn" : `${currentPlayer.name}'s Turn`}
                    </Badge>
                    <div className="flex flex-col gap-1">
                        <div className="flex items-center justify-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/10">
                            <RotateCcw className={cn("h-3 w-3 transition-transform duration-500", direction === 1 ? "rotate-0" : "rotate-180")} />
                            <span className="text-[9px] font-black uppercase tracking-tighter">{direction === 1 ? "clockwise" : "counter-clockwise"}</span>
                        </div>
                        <div className={cn(
                            "flex items-center justify-center gap-2 px-4 py-2 rounded-xl border-2 font-black italic uppercase tracking-widest",
                            (activeSuit === 'H' || activeSuit === 'D') ? "bg-red-500/10 border-red-500 text-red-500" : "bg-white/5 border-white text-white"
                        )}>
                            <span className="text-xl">{SUIT_SYMBOLS[activeSuit]}</span>
                            <span className="text-[10px]">{SUIT_LABELS[activeSuit]}</span>
                        </div>
                    </div>
                </div>

                {/* RIGHT: Discard pile */}
                <div className="relative w-20 h-32">
                    {discardPile.slice(-3).map((card, i, arr) => (
                        <div 
                            key={card.id}
                            className={cn(
                                "absolute top-0 left-0 w-20 h-32 rounded-xl border-2 shadow-2xl transition-all",
                                (card.suit === 'H' || card.suit === 'D') ? "bg-white border-red-100 text-red-600" : "bg-white border-slate-100 text-slate-900",
                                card.rank === 'Joker' && "bg-orange-100 border-orange-300 text-orange-600",
                                i === arr.length - 1 ? "z-30 opacity-100" : `z-${10 + i} opacity-40`
                            )}
                            style={{ transform: `translate(${i * 3}px, ${i * 3}px)` }}
                        >
                            <div className="p-2 h-full flex flex-col items-center justify-center relative">
                                <span className="absolute top-1 left-1 text-[10px] font-black">{card.rank === 'Joker' ? 'JKR' : card.rank}</span>
                                <span className="text-3xl font-black">{card.rank === 'Joker' ? '🤡' : SUIT_SYMBOLS[card.suit]}</span>
                                <span className="absolute bottom-1 right-1 text-[10px] font-black rotate-180">{card.rank === 'Joker' ? 'JKR' : card.rank}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* SECTION 4 — Player hand */}
            <div className="space-y-4">
                <div className="flex items-center justify-between px-2">
                    <span className="text-xs font-black uppercase tracking-widest opacity-60 italic">Your Hand</span>
                    <Badge variant="secondary" className="bg-primary/20 text-primary font-black">{players[0]?.hand.length}</Badge>
                </div>
                
                <div className="flex gap-3 overflow-x-auto pb-8 pt-4 px-2 scrollbar-hide h-44">
                    {players[0]?.hand.map((card) => {
                        const playable = isPlayable(card, topCard, activeSuit, penaltyStack) && turnIndex === 0;
                        const isSelected = selectedCardId === card.id;
                        const isRed = card.suit === 'H' || card.suit === 'D';

                        return (
                            <button
                                key={card.id}
                                disabled={turnIndex !== 0}
                                onClick={() => playable && setSelectedCardId(card.id)}
                                className={cn(
                                    "relative w-24 h-36 rounded-xl bg-white shadow-xl transition-all shrink-0 border-2",
                                    isRed ? "text-red-600 border-red-50" : "text-slate-900 border-slate-50",
                                    !playable && "opacity-45 grayscale cursor-not-allowed",
                                    playable && "hover:-translate-y-1 active:scale-95",
                                    isSelected && "-translate-y-4 ring-4 ring-blue-500 border-blue-400",
                                    card.rank === 'J' && "border-dashed border-4 border-indigo-400",
                                    card.rank === 'Joker' && "bg-slate-200 grayscale-0 border-orange-200 text-orange-600"
                                )}
                            >
                                <div className="p-2 h-full flex flex-col justify-between items-stretch">
                                    <div className="flex flex-col items-start leading-none">
                                        <span className="text-sm font-black">{card.rank === 'Joker' ? 'JKR' : card.rank}</span>
                                        <span className="text-xs">{card.rank === 'Joker' ? '🤡' : SUIT_SYMBOLS[card.suit]}</span>
                                    </div>
                                    <div className="flex flex-col items-center">
                                        <span className="text-4xl font-black">{card.rank === 'Joker' ? 'JKR' : card.rank}</span>
                                        <span className="text-xl opacity-20">{card.rank === 'Joker' ? '🤡' : SUIT_SYMBOLS[card.suit]}</span>
                                    </div>
                                    <div className="flex flex-col items-start leading-none rotate-180">
                                        <span className="text-sm font-black">{card.rank === 'Joker' ? 'JKR' : card.rank}</span>
                                        <span className="text-xs">{card.rank === 'Joker' ? '🤡' : SUIT_SYMBOLS[card.suit]}</span>
                                    </div>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* SECTION 5 — Action buttons row */}
            <div className="grid grid-cols-2 gap-3 pb-8">
                <Button 
                    className="h-14 rounded-2xl font-black uppercase tracking-tighter bg-blue-600 hover:bg-blue-700 shadow-xl"
                    disabled={!selectedCardId || turnIndex !== 0}
                    onClick={() => {
                        const card = players[0].hand.find(c => c.id === selectedCardId);
                        if (card) playCard('player', card);
                    }}
                >
                    {selectedCardId ? `Play ${players[0].hand.find(c => c.id === selectedCardId)?.rank}` : "Select Card"}
                </Button>

                <Button 
                    variant="outline" 
                    className="h-14 rounded-2xl font-black uppercase tracking-tighter border-white/20 bg-white/5"
                    disabled={turnIndex !== 0 || players[0].hand.some(c => isPlayable(c, topCard, activeSuit, penaltyStack))}
                    onClick={() => handleDraw('player')}
                >
                    Draw Card
                </Button>

                {players[0]?.hand.length === 1 && (
                    <Button 
                        className={cn(
                            "col-span-2 h-14 rounded-2xl font-black uppercase tracking-widest text-black shadow-2xl",
                            players[0].calledLastCard ? "bg-green-500" : "bg-amber-500 animate-pulse"
                        )}
                        onClick={() => {
                            const up = [...players];
                            up[0].calledLastCard = true;
                            setPlayers(up);
                            toast({ title: "LAST CARD CALLED! 🛡️" });
                        }}
                    >
                        {players[0].calledLastCard ? "Last Card Called" : "Last Card!"}
                    </Button>
                )}

                {catchButtonVisible && (
                    <Button 
                        className="col-span-2 h-14 rounded-2xl font-black uppercase tracking-widest bg-red-600 animate-in zoom-in"
                        onClick={() => {
                            const target = players.find(p => p.isBot && p.hand.length === 1 && !p.calledLastCard);
                            if (target) {
                                addLog(`CAUGHT! ${target.name} takes penalty!`, 'player');
                                const updated = [...players];
                                const tIdx = updated.findIndex(p => p.id === target.id);
                                const penalty = drawPile.splice(0, 2);
                                updated[tIdx].hand.push(...penalty);
                                setPlayers(updated);
                                setCatchButtonVisible(false);
                            }
                        }}
                    >
                        Catch Opponent!
                    </Button>
                )}
            </div>

            {/* SECTION 6 — Suit picker modal (inline) */}
            {showSuitPicker && (
                <div className="bg-slate-900 border-2 border-blue-500/50 p-6 rounded-[2.5rem] space-y-4 animate-in slide-in-from-bottom-4 shadow-2xl mb-12">
                    <p className="text-center font-black uppercase tracking-[0.2em] text-blue-400 text-xs">Switch Active Suit</p>
                    <div className="grid grid-cols-4 gap-4">
                        {(['H', 'D', 'C', 'S'] as Suit[]).map(s => (
                            <button 
                                key={s}
                                onClick={() => {
                                    setActiveSuit(s);
                                    setShowSuitPicker(false);
                                    nextTurn();
                                }}
                                className={cn(
                                    "aspect-square rounded-2xl border-2 flex items-center justify-center text-4xl shadow-lg transition-transform active:scale-90",
                                    (s === 'H' || s === 'D') ? "bg-red-500/20 border-red-500 text-red-500" : "bg-white/10 border-white/20 text-white"
                                )}
                            >
                                {SUIT_SYMBOLS[s]}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Victory Overlay */}
            {status === 'finished' && winner && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-6">
                    <CardContainer className="max-w-sm w-full bg-background p-12 text-center rounded-[3rem] border-4 border-primary/20 shadow-2xl scale-110">
                        <Trophy className={cn("h-24 w-24 mx-auto mb-6", winner.isBot ? "text-slate-500" : "text-yellow-400 animate-bounce")} />
                        <h2 className="text-5xl font-black italic uppercase tracking-tighter mb-4">
                            {winner.id === 'player' ? "VICTORY!" : "DEFEAT"}
                        </h2>
                        <p className="text-muted-foreground font-bold mb-10 leading-tight">
                            {winner.name} cleared their hand first!
                        </p>
                        <Button size="lg" className="w-full h-16 rounded-2xl text-xl font-black uppercase" onClick={initGame}>
                            Battle Again
                        </Button>
                    </CardContainer>
                </div>
            )}
        </div>
    );
}
