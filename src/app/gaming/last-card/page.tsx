'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card as CardContainer, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
    ArrowLeft, 
    User, 
    Users, 
    Plus, 
    Loader2, 
    Brain,
    Rocket,
    Check,
    Gamepad2,
    History,
    RefreshCcw,
    Zap,
    ChevronDown,
    ArrowRight,
    Search
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { doc, setDoc, getDoc, collection, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Card, Suit, Rank, createDeck, isPlayable, SUIT_SYMBOLS } from '@/lib/last-card-logic';

const tiers = [
    { id: 'casual', label: 'Casual', range: [1, 10], color: 'text-green-500', icon: Gamepad2 },
    { id: 'intermediate', label: 'Intermediate', range: [11, 20], color: 'text-amber-500', icon: Brain },
    { id: 'competitive', label: 'Competitive', range: [21, 30], color: 'text-red-500', icon: Rocket },
];

/**
 * @fileOverview Last Card Game Engine UI.
 * Features a structured layout with play logging, 3D card stacking, and tactical AI opponents.
 */

export default function LastCardLobby() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const mode = searchParams.get('mode');
    const level = searchParams.get('level');
    const [selectedTier, setSelectedTier] = useState<string | null>(null);
    const [joinCode, setJoinCode] = useState('');
    const [isActionInProgress, setIsActionInProgress] = useState(false);
    const { toast } = useToast();
    const { user, firestore } = useFirebase();

    // Game State
    const [gameMounted, setGameMounted] = useState(false);
    const [hand, setHand] = useState<Card[]>([]);
    const [opponents, setOpponents] = useState<{ id: string, name: string, cards: number, isThinking: boolean }[]>([]);
    const [discardPile, setDiscardPile] = useState<Card[]>([]);
    const [deck, setDeck] = useState<Card[]>([]);
    const [turn, setTurn] = useState<number>(0); // 0: Player, 1-3: AIs
    const [direction, setDirection] = useState<'clockwise' | 'counter-clockwise'>('clockwise');
    const [activeSuit, setActiveSuit] = useState<Suit | null>(null);
    const [playLog, setPlayLog] = useState<string[]>([]);
    const [selectedCardIdx, setSelectedCardIdx] = useState<number | null>(null);
    const [showSuitPicker, setShowSuitPicker] = useState(false);
    const [lastCardCalled, setLastCardCalled] = useState(false);
    const [canCatch, setCanCatch] = useState<{ aiIdx: number, expires: number } | null>(null);
    const [penaltyBanner, setPenaltyBanner] = useState<string | null>(null);
    const [winner, setWinner] = useState<string | null>(null);

    const progressRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, 'users', user.uid, 'gameProgress', 'lastCard', 'soloLevels');
    }, [user, firestore]);
    const { data: progress } = useCollection<any>(progressRef);
    const completedCount = progress?.length || 0;

    // Initialize Solo Game
    useEffect(() => {
        if (mode === 'solo' && level && !gameMounted) {
            const initialDeck = createDeck();
            const pHand = initialDeck.splice(0, 5);
            const aiOpponents = [
                { id: 'ai1', name: 'Bot 1', cards: 5, isThinking: false },
                { id: 'ai2', name: 'Bot 2', cards: 5, isThinking: false },
                { id: 'ai3', name: 'Bot 3', cards: 5, isThinking: false }
            ];
            // Setup Discard Pile with non-action starter
            let starterIdx = initialDeck.findIndex(c => !c.isAction);
            if (starterIdx === -1) starterIdx = 0;
            const starter = initialDeck.splice(starterIdx, 1)[0];

            setHand(pHand);
            setOpponents(aiOpponents);
            setDeck(initialDeck);
            setDiscardPile([starter]);
            setActiveSuit(starter.suit);
            setGameMounted(true);
            addLog("Game started!");
        }
    }, [mode, level, gameMounted]);

    const addLog = (msg: string) => {
        setPlayLog(prev => [msg, ...prev].slice(0, 5));
    };

    const handleDraw = () => {
        if (turn !== 0 || winner) return;
        const newDeck = [...deck];
        const drawn = newDeck.pop();
        if (!drawn) {
            toast({ title: "Deck empty!" });
            return;
        }
        setDeck(newDeck);
        setHand(prev => [...prev, drawn]);
        addLog("You drew a card");
        setTurn(1); // End turn
    };

    const handlePlayCard = (idx: number) => {
        if (turn !== 0 || winner) return;
        const card = hand[idx];
        const top = discardPile[discardPile.length - 1];
        
        if (!isPlayable(card, top, activeSuit!, 0)) {
            toast({ variant: 'destructive', title: "Invalid move!" });
            return;
        }

        const newHand = hand.filter((_, i) => i !== idx);
        const newDiscard = [...discardPile, card];
        
        setHand(newHand);
        setDiscardPile(newDiscard);
        setActiveSuit(card.suit);
        setSelectedCardIdx(null);
        addLog(`You played ${card.rank} of ${card.suit}`);

        if (newHand.length === 0) {
            setWinner("You");
            return;
        }

        // Process Action Cards
        if (card.rank === '2') {
            setPenaltyBanner("Next picks 2!");
            setTimeout(() => setPenaltyBanner(null), 2000);
        } else if (card.rank === '8') {
            setDirection(prev => prev === 'clockwise' ? 'counter-clockwise' : 'clockwise');
            setShowSuitPicker(true);
            return; // Wait for suit selection
        }

        setTurn(1);
    };

    const handleCreateMultiplayer = async () => {
        if (!user || !firestore) return;
        setIsActionInProgress(true);
        const roomCode = Math.floor(100000 + Math.random() * 900000).toString();
        try {
            await setDoc(doc(firestore, 'lastcard_rooms', roomCode), {
                hostId: user.uid,
                hostName: user.displayName || 'Host',
                playersJoined: [user.uid],
                maxPlayers: 4,
                status: 'waiting',
                createdAt: serverTimestamp()
            });
            router.push(`/gaming/last-card/${roomCode}`);
        } catch (e) {
            toast({ variant: 'destructive', title: "Failed to create game" });
        } finally {
            setIsActionInProgress(false);
        }
    };

    const handleJoinGame = async () => {
        if (!joinCode || !user || !firestore) return;
        setIsActionInProgress(true);
        const roomRef = doc(firestore, 'lastcard_rooms', joinCode);
        const snap = await getDoc(roomRef);
        if (snap.exists()) {
            const data = snap.data();
            if (data.playersJoined.includes(user.uid)) {
                router.push(`/gaming/last-card/${joinCode}`);
                return;
            }
            await setDoc(roomRef, {
                playersJoined: [...data.playersJoined, user.uid]
            }, { merge: true });
            router.push(`/gaming/last-card/${joinCode}`);
        } else {
            toast({ variant: 'destructive', title: "Game room not found" });
            setIsActionInProgress(false);
        }
    };

    if (mode === 'solo' && level) {
        const topCard = discardPile[discardPile.length - 1];

        return (
            <div className="min-h-screen bg-slate-950 flex flex-col p-4 pb-24 overflow-hidden relative select-none text-white">
                <header className="flex items-center justify-between py-2 border-b border-white/10 mb-4">
                    <Button variant="ghost" onClick={() => router.back()} className="text-white"><ArrowLeft className="mr-2 h-4" /> Quit</Button>
                    <div className="text-center">
                        <h2 className="text-xl font-black italic uppercase tracking-tighter text-primary">Solo Lvl {level}</h2>
                    </div>
                    <div className="w-10" />
                </header>

                {/* SECTION 1: Opponents */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                    {opponents.map((ai, i) => (
                        <div key={ai.id} className={cn(
                            "flex flex-col items-center p-3 rounded-2xl transition-all duration-500",
                            turn === i + 1 ? "bg-primary/10 ring-2 ring-primary/40 scale-105 shadow-2xl" : "opacity-60"
                        )}>
                            <p className="text-[10px] font-black uppercase tracking-widest mb-2">{ai.name}</p>
                            <div className="flex -space-x-4 mb-2 overflow-hidden px-4">
                                {Array.from({ length: ai.cards }).map((_, idx) => (
                                    <div key={idx} className="w-8 h-12 bg-blue-600 rounded-md border border-white/20 shadow-lg shrink-0" />
                                ))}
                            </div>
                            <Badge variant={turn === i + 1 ? 'secondary' : 'outline'} className={cn("text-[8px] font-bold uppercase", turn === i + 1 && "bg-amber-500 text-black animate-pulse")}>
                                {turn === i + 1 ? 'Thinking...' : `${ai.cards} Cards`}
                            </Badge>
                        </div>
                    ))}
                </div>

                {/* SECTION 2: Play Log */}
                <ScrollArea className="w-full whitespace-nowrap mb-6">
                    <div className="flex gap-2 px-2 h-8 items-center">
                        {playLog.map((log, i) => (
                            <Badge key={i} className={cn(
                                "h-6 rounded-full px-3 text-[9px] font-bold uppercase tracking-tighter shrink-0",
                                i === 0 ? "bg-blue-600 text-white shadow-lg animate-in slide-in-from-left" : "bg-white/10 text-white/40"
                            )}>
                                {log}
                            </Badge>
                        ))}
                    </div>
                    <ScrollBar orientation="horizontal" />
                </ScrollArea>

                {/* SECTION 3: Center Table */}
                <div className="flex-1 grid grid-cols-3 gap-4 items-center mb-8">
                    {/* Draw Pile */}
                    <div className="flex flex-col items-center gap-2 cursor-pointer group" onClick={handleDraw}>
                        <p className="text-[9px] font-black uppercase text-muted-foreground">{deck.length} left</p>
                        <div className="w-20 h-28 bg-slate-800 rounded-xl border-2 border-dashed border-white/20 flex flex-col items-center justify-center transition-all group-hover:border-primary/50 group-active:scale-95 shadow-inner">
                            <Plus className="h-6 w-6 opacity-20" />
                            <p className="text-[8px] font-black uppercase text-center mt-2 px-2 opacity-40">Tap to Pick</p>
                        </div>
                    </div>

                    {/* Game Info */}
                    <div className="flex flex-col items-center gap-3">
                         <Badge className={cn("h-8 px-4 rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl", turn === 0 ? "bg-green-500" : "bg-amber-500 text-black")}>
                            {turn === 0 ? 'Your Turn' : `AI ${turn}'s Turn`}
                        </Badge>
                        <div className="flex flex-col items-center gap-1">
                             <div className={cn("text-[9px] font-black uppercase transition-all duration-700", direction === 'clockwise' ? 'rotate-0' : 'rotate-180')}>
                                🔄 {direction}
                             </div>
                             {activeSuit && (
                                <Badge variant="outline" className={cn("h-10 px-4 rounded-xl text-xl gap-2", (activeSuit === 'H' || activeSuit === 'D') ? 'text-red-500 border-red-500/20' : 'text-white border-white/10')}>
                                    {SUIT_SYMBOLS[activeSuit]} <span className="text-[10px] font-black">{activeSuit}</span>
                                </Badge>
                             )}
                        </div>
                        {penaltyBanner && <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-red-600 text-white px-8 py-3 rounded-full font-black italic uppercase text-lg shadow-2xl animate-bounce z-50">{penaltyBanner}</div>}
                    </div>

                    {/* Discard Pile */}
                    <div className="flex items-center justify-center">
                        <div className="relative w-20 h-28">
                            {discardPile.slice(-3).map((card, i) => (
                                <CardComponent 
                                    key={card.id} 
                                    card={card} 
                                    className="absolute inset-0 shadow-2xl" 
                                    style={{ transform: `translate(${i * 3}px, ${i * -3}px) rotate(${i * 2}deg)`, zIndex: i }} 
                                />
                            ))}
                        </div>
                    </div>
                </div>

                {/* SECTION 4: Player Hand */}
                <div className="space-y-4">
                    <div className="flex justify-between items-center px-1">
                        <p className="text-xs font-black uppercase italic tracking-tighter">Your Hand</p>
                        <Badge variant="outline" className="text-[10px]">{hand.length} Cards</Badge>
                    </div>
                    <ScrollArea className="w-full whitespace-nowrap pb-4">
                        <div className="flex gap-3 px-1 h-44 items-end">
                            {hand.map((card, i) => {
                                const playable = isPlayable(card, topCard, activeSuit!, 0);
                                return (
                                    <CardComponent 
                                        key={card.id} 
                                        card={card} 
                                        className={cn(
                                            "transition-all duration-300",
                                            selectedCardIdx === i && "-translate-y-4 ring-4 ring-blue-500 shadow-2xl",
                                            !playable && turn === 0 && "opacity-40 grayscale cursor-not-allowed",
                                            playable && turn === 0 && "cursor-pointer hover:-translate-y-2"
                                        )}
                                        onClick={() => turn === 0 && playable && setSelectedCardIdx(i)}
                                    />
                                );
                            })}
                        </div>
                        <ScrollBar orientation="horizontal" />
                    </ScrollArea>
                </div>

                {/* SECTION 5: Actions */}
                <div className="grid grid-cols-2 gap-3 mt-4">
                    <Button 
                        disabled={selectedCardIdx === null || turn !== 0} 
                        className="h-14 rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl bg-blue-600 hover:bg-blue-500"
                        onClick={() => selectedCardIdx !== null && handlePlayCard(selectedCardIdx)}
                    >
                        Play {selectedCardIdx !== null ? `${hand[selectedCardIdx].rank}${SUIT_SYMBOLS[hand[selectedCardIdx].suit]}` : 'Selected'}
                    </Button>
                    <Button 
                        disabled={turn !== 0 || hand.some(c => isPlayable(c, topCard, activeSuit!, 0))} 
                        variant="outline"
                        className="h-14 rounded-2xl text-xs font-black uppercase tracking-widest border-white/20"
                        onClick={handleDraw}
                    >
                        Draw Card
                    </Button>
                </div>

                {/* SECTION 6: Suit Picker */}
                {showSuitPicker && (
                    <div className="mt-4 p-6 bg-slate-900 rounded-[2rem] border-2 border-primary/20 shadow-2xl animate-in slide-in-from-bottom-4">
                        <p className="text-center text-[10px] font-black uppercase tracking-widest mb-4 opacity-60">Pick Active Suit</p>
                        <div className="grid grid-cols-4 gap-4">
                            {(['H', 'D', 'C', 'S'] as Suit[]).map(s => (
                                <Button 
                                    key={s} 
                                    variant="outline" 
                                    className={cn("h-16 text-3xl rounded-2xl", (s === 'H' || s === 'D') ? 'text-red-500 border-red-500/20' : 'text-white border-white/10')}
                                    onClick={() => { setActiveSuit(s); setShowSuitPicker(false); setTurn(1); }}
                                >
                                    {SUIT_SYMBOLS[s]}
                                </Button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Win Overlay */}
                {winner && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-6 animate-in fade-in">
                        <CardContainer className="max-w-sm w-full bg-slate-900 p-12 text-center space-y-8 rounded-[3rem] border-4 border-primary/20 shadow-2xl">
                            <Trophy className="h-24 w-24 mx-auto text-yellow-400 animate-bounce" />
                            <h2 className="text-5xl font-black italic uppercase tracking-tighter">{winner === 'You' ? 'VICTORY!' : 'DEFEAT'}</h2>
                            <p className="text-muted-foreground font-medium uppercase tracking-widest text-xs">{winner} cleared all cards.</p>
                            <Button size="lg" className="w-full h-16 rounded-full text-xl bg-primary" onClick={() => window.location.reload()}>Play Again</Button>
                        </CardContainer>
                    </div>
                )}
            </div>
        );
    }

    if (!mode) {
        return (
            <div className="container max-w-4xl mx-auto py-12 px-4 pb-24 text-center space-y-12">
                <Button variant="ghost" onClick={() => router.push('/gaming')} className="mb-4"><ArrowLeft className="mr-2 h-4 w-4" /> Gaming Zone</Button>
                <div className="space-y-4">
                    <h1 className="text-6xl font-black italic uppercase tracking-tighter text-primary">Last Card</h1>
                    <p className="text-muted-foreground uppercase tracking-[0.2em] text-xs font-bold">The Strategic Card Duel</p>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                    <CardContainer className="hover:shadow-2xl transition-all cursor-pointer group rounded-[2.5rem] border-2 border-transparent hover:border-primary/20 overflow-hidden" onClick={() => router.push('?mode=solo')}>
                        <div className="h-48 bg-primary/5 flex items-center justify-center">
                            <User className="h-20 w-20 text-primary transition-transform group-hover:scale-110" />
                        </div>
                        <CardHeader>
                            <CardTitle className="text-2xl font-black uppercase italic tracking-tighter">Solo vs AI (3 Opponents)</CardTitle>
                            <CardDescription>Practice against 3 intelligent bots across 30 levels.</CardDescription>
                        </CardHeader>
                    </CardContainer>

                    <CardContainer className="hover:shadow-2xl transition-all cursor-pointer group rounded-[2.5rem] border-2 border-transparent hover:border-emerald-500/20 overflow-hidden" onClick={() => router.push('?mode=multiplayer')}>
                        <div className="h-48 bg-emerald-500/5 flex items-center justify-center">
                            <Users className="h-20 w-20 text-emerald-500 transition-transform group-hover:scale-110" />
                        </div>
                        <CardHeader>
                            <CardTitle className="text-2xl font-black uppercase italic tracking-tighter">Play with Friends</CardTitle>
                            <CardDescription>Live real-time matches for up to 4 players.</CardDescription>
                        </CardHeader>
                    </CardContainer>
                </div>
            </div>
        );
    }

    if (mode === 'solo' && !level) {
        if (!selectedTier) {
            return (
                <div className="container max-w-2xl mx-auto py-12 px-4 pb-24 space-y-8 text-center">
                    <Button variant="ghost" onClick={() => router.push('?')}><ArrowLeft className="mr-2 h-4 w-4" /> Mode Selection</Button>
                    <div className="space-y-4">
                        <h2 className="text-4xl font-black uppercase italic tracking-tighter">Difficulty Tiers</h2>
                        <Progress value={(completedCount / 30) * 100} className="h-2" />
                        <p className="text-xs font-bold uppercase opacity-60">{completedCount} / 30 Levels Mastered</p>
                    </div>

                    <div className="grid gap-4">
                        {tiers.map((tier) => (
                            <Button 
                                key={tier.id}
                                variant="outline" 
                                className={cn("h-24 rounded-3xl border-2 flex items-center justify-between px-8 text-xl font-black uppercase italic tracking-tighter", tier.color)}
                                onClick={() => setSelectedTier(tier.id)}
                            >
                                <div className="flex items-center gap-4">
                                    <tier.icon className="h-8 w-8" />
                                    <span>{tier.label}</span>
                                </div>
                                <span className="text-xs opacity-60">Lvl {tier.range[0]}-{tier.range[1]}</span>
                            </Button>
                        ))}
                    </div>
                </div>
            );
        }

        const currentTier = tiers.find(t => t.id === selectedTier)!;
        const levels = Array.from({ length: 10 }, (_, i) => currentTier.range[0] + i);

        return (
            <div className="container max-w-4xl mx-auto py-12 px-4 pb-24 space-y-8">
                <Button variant="ghost" onClick={() => setSelectedTier(null)}><ArrowLeft className="mr-2 h-4 w-4" /> Tiers</Button>
                <div className="text-center">
                    <h2 className={cn("text-5xl font-black uppercase italic tracking-tighter", currentTier.color)}>{currentTier.label} Arena</h2>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                    {levels.map((lvl) => {
                        const isDone = progress?.some(p => p.id === lvl.toString());
                        const isUnlocked = lvl === 1 || isDone || progress?.some(p => parseInt(p.id) === lvl - 1);
                        return (
                            <Button 
                                key={lvl}
                                disabled={!isUnlocked}
                                variant={isDone ? "default" : "outline"}
                                className={cn("h-24 rounded-2xl flex flex-col gap-1 transition-all", isUnlocked ? "shadow-md hover:scale-105" : "opacity-40")}
                                onClick={() => router.push(`/gaming/last-card?mode=solo&level=${lvl}`)}
                            >
                                <span className="text-2xl font-black font-mono">{lvl}</span>
                                {isDone && <Check className="h-4 w-4 text-white" />}
                            </Button>
                        );
                    })}
                </div>
            </div>
        );
    }

    return (
        <div className="container max-w-xl mx-auto py-12 px-4 pb-24 space-y-12">
             <Button variant="ghost" onClick={() => router.push('?')}><ArrowLeft className="mr-2 h-4 w-4" /> Mode Selection</Button>
             <div className="text-center space-y-4">
                 <div className="bg-emerald-500/10 p-6 rounded-full inline-block">
                    <Users className="h-16 w-16 text-emerald-500" />
                 </div>
                 <h2 className="text-5xl font-black uppercase italic tracking-tighter text-emerald-600">Multiplayer Hub</h2>
                 <p className="text-muted-foreground italic">"Outplay your friends, clear your hand first."</p>
             </div>

             <div className="space-y-6">
                <Button className="w-full h-16 rounded-2xl text-xl font-black uppercase italic bg-emerald-600 hover:bg-emerald-700 shadow-xl" onClick={handleCreateMultiplayer} disabled={isActionInProgress}>
                    {isActionInProgress ? <Loader2 className="animate-spin mr-2" /> : <Plus className="mr-2" />}
                    Create Game Lobby
                </Button>

                <div className="relative py-4">
                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t"></div></div>
                    <div className="relative flex justify-center text-xs uppercase"><span className="bg-background px-2 text-muted-foreground font-bold">OR JOIN ROOM</span></div>
                </div>

                <div className="flex gap-2">
                    <Input 
                        placeholder="6-Digit Code" 
                        value={joinCode} 
                        onChange={(e) => setJoinCode(e.target.value.substring(0, 6))}
                        className="h-16 text-center text-2xl font-mono tracking-widest rounded-2xl border-2"
                    />
                    <Button size="lg" className="h-16 rounded-2xl bg-emerald-500 hover:bg-emerald-600" onClick={handleJoinGame} disabled={isActionInProgress || joinCode.length < 6}>
                        {isActionInProgress ? <Loader2 className="animate-spin" /> : "Join"}
                    </Button>
                </div>
             </div>
        </div>
    );
}

function CardComponent({ card, className, style, onClick }: { card: Card, className?: string, style?: React.CSSProperties, onClick?: () => void }) {
    const isRed = card.suit === 'H' || card.suit === 'D';
    return (
        <div 
            onClick={onClick}
            style={style}
            className={cn(
                "bg-white rounded-xl shadow-xl flex flex-col items-center justify-between py-2 border-2 w-20 h-28 shrink-0 select-none",
                isRed ? "text-red-600 border-red-100" : "text-slate-900 border-slate-100",
                card.rank === 'J' && "border-dashed border-primary/50",
                card.rank === 'Joker' && "bg-slate-100 text-amber-600 border-amber-200",
                className
            )}
        >
            <div className="w-full px-2 flex justify-start font-black text-[10px] leading-none">{card.rank === 'Joker' ? 'JK' : card.rank}{SUIT_SYMBOLS[card.suit]}</div>
            <div className="text-3xl font-black">{card.rank === 'Joker' ? '🤡' : SUIT_SYMBOLS[card.suit]}</div>
            <div className="w-full px-2 flex justify-end font-black text-[10px] leading-none rotate-180">{card.rank === 'Joker' ? 'JK' : card.rank}{SUIT_SYMBOLS[card.suit]}</div>
        </div>
    );
}
