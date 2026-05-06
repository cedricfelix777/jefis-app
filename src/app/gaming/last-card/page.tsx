'use client';

import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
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
    RefreshCcw,
    Zap,
    X,
    Trophy,
    Info,
    History,
    AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { doc, setDoc, getDoc, collection, serverTimestamp, updateDoc, onSnapshot } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Card, Suit, createDeck, shuffle, isPlayable, SUIT_SYMBOLS } from '@/lib/last-card-logic';

type GamePhase = 'setup' | 'shuffling' | 'dealing' | 'playing' | 'roundResults' | 'tournamentResults';
type Mode = 'solo' | 'multiplayer' | null;

interface Player {
    id: string;
    name: string;
    isAI: boolean;
    cards: Card[];
    score: number;
    isEliminated: boolean;
    lastCardCalled: boolean;
}

export default function LastCardGame() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { toast } = useToast();
    const { user, firestore } = useFirebase();

    // Setup State
    const [phase, setPhase] = useState<GamePhase>('setup');
    const [mode, setMode] = useState<Mode>(null);
    const [cardCount, setCardCount] = useState(5);
    const [playerCount, setPlayerCount] = useState(2);
    const [difficulty, setDifficulty] = useState<'casual' | 'intermediate' | 'competitive'>('casual');

    // Game Engine State
    const [deck, setDeck] = useState<Card[]>([]);
    const [discardPile, setDiscardPile] = useState<Card[]>([]);
    const [players, setPlayers] = useState<Player[]>([]);
    const [currentTurn, setCurrentTurn] = useState(0);
    const [direction, setDirection] = useState<'clockwise' | 'counter-clockwise'>('clockwise');
    const [activeSuit, setActiveSuit] = useState<Suit | null>(null);
    const [penaltyStack, setPenaltyStack] = useState(0);
    const [playLog, setPlayLog] = useState<string[]>([]);
    const [selectedCardIdx, setSelectedCardIdx] = useState<number | null>(null);
    const [showSuitPicker, setShowSuitPicker] = useState(false);
    const [canCatch, setCanCatch] = useState<{ aiIdx: number, expires: number } | null>(null);
    const [penaltyBanner, setPenaltyBanner] = useState<string | null>(null);
    const [winner, setWinner] = useState<string | null>(null);
    
    // Dealing Animation State
    const [isDealing, setIsDealing] = useState(false);
    const [dealingTo, setDealingTo] = useState<string>('');

    const gameStartTime = useRef(Date.now());

    // --- SOUND EFFECTS ---
    const playShuffleSound = () => {
        if (typeof window === 'undefined') return;
        try {
            const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
            const bufferSize = audioCtx.sampleRate * 0.5;
            const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
            const noise = audioCtx.createBufferSource();
            noise.buffer = buffer;
            const filter = audioCtx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(1000, audioCtx.currentTime);
            noise.connect(filter);
            filter.connect(audioCtx.destination);
            noise.start();
        } catch (e) {}
    };

    // --- GAME ACTIONS ---
    const addLog = (msg: string) => {
        setPlayLog(prev => [msg, ...prev].slice(0, 5));
    };

    const initializeGame = async () => {
        const totalNeeded = playerCount * cardCount + 1;
        if (totalNeeded > 54) {
            toast({ variant: 'destructive', title: 'Invalid Setup', description: `${totalNeeded} cards needed but deck has 54. Choose fewer cards or players.` });
            return;
        }

        setPhase('shuffling');
        playShuffleSound();

        setTimeout(() => {
            const fullDeck = createDeck();
            const newPlayers: Player[] = [];
            
            // Create human player
            newPlayers.push({
                id: user?.uid || 'player-1',
                name: user?.displayName || 'You',
                isAI: false,
                cards: [],
                score: 0,
                isEliminated: false,
                lastCardCalled: false
            });

            // Create AI players
            for (let i = 1; i < playerCount; i++) {
                newPlayers.push({
                    id: `ai-${i}`,
                    name: `AI Bot ${i}`,
                    isAI: true,
                    cards: [],
                    score: 0,
                    isEliminated: false,
                    lastCardCalled: false
                });
            }

            setPlayers(newPlayers);
            setDeck(fullDeck);
            setPhase('dealing');
            dealCards(fullDeck, newPlayers);
        }, 2000);
    };

    const dealCards = async (currentDeck: Card[], currentPlayers: Player[]) => {
        setIsDealing(true);
        let tempDeck = [...currentDeck];
        let tempPlayers = currentPlayers.map(p => ({ ...p, cards: [] }));

        for (let i = 0; i < cardCount; i++) {
            for (let j = 0; j < tempPlayers.length; j++) {
                if (tempPlayers[j].isEliminated) continue;
                setDealingTo(tempPlayers[j].name);
                const card = tempDeck.pop()!;
                tempPlayers[j].cards.push(card);
                setPlayers([...tempPlayers]);
                setDeck([...tempDeck]);
                await new Promise(r => setTimeout(r, 400));
            }
        }

        const starter = tempDeck.pop()!;
        setDiscardPile([starter]);
        setActiveSuit(starter.suit);
        setDeck(tempDeck);
        setIsDealing(false);
        setPhase('playing');
        addLog("✓ Ready to play");
    };

    const handleReshuffle = () => {
        if (discardPile.length < 2) return;
        const topCard = discardPile[discardPile.length - 1];
        const toShuffle = discardPile.slice(0, -1);
        const newDeck = shuffle(toShuffle);
        setDeck(newDeck);
        setDiscardPile([topCard]);
        toast({ title: "Deck reshuffled!", description: "Continuing play...", className: "bg-amber-500 text-white" });
    };

    const handleDraw = () => {
        if (phase !== 'playing' || currentTurn !== 0 || isDealing) return;
        
        let currentDeck = [...deck];
        if (currentDeck.length === 0) {
            handleReshuffle();
            return;
        }

        const drawn = currentDeck.pop()!;
        const updatedPlayers = [...players];
        updatedPlayers[0].cards.push(drawn);
        updatedPlayers[0].lastCardCalled = false; // Reset if they drew

        setDeck(currentDeck);
        setPlayers(updatedPlayers);
        addLog("You drew a card");
        nextTurn();
    };

    const handlePlayCard = (idx: number) => {
        if (phase !== 'playing' || currentTurn !== 0 || selectedCardIdx === null) return;
        
        const card = players[0].cards[idx];
        const top = discardPile[discardPile.length - 1];

        if (!isPlayable(card, top, activeSuit!, penaltyStack)) {
            toast({ variant: 'destructive', title: "Invalid move!" });
            return;
        }

        executeMove(0, idx);
    };

    const executeMove = (playerIdx: number, cardIdx: number) => {
        const player = players[playerIdx];
        const card = player.cards[cardIdx];
        
        const newPlayers = [...players];
        newPlayers[playerIdx].cards = player.cards.filter((_, i) => i !== cardIdx);
        
        setPlayers(newPlayers);
        setDiscardPile(prev => [...prev, card]);
        setActiveSuit(card.suit);
        setSelectedCardIdx(null);
        addLog(`${player.name} played ${card.rank} of ${card.suit}`);

        // Logic for special cards
        if (card.rank === '2') {
            setPenaltyStack(prev => prev + 2);
            setPenaltyBanner("Next player picks 2!");
            setTimeout(() => setPenaltyBanner(null), 2000);
        } else if (card.rank === 'Joker') {
            setPenaltyStack(prev => prev + 5);
            setPenaltyBanner("PICK 5!");
            setTimeout(() => setPenaltyBanner(null), 2000);
        } else if (card.rank === '8') {
            setDirection(prev => prev === 'clockwise' ? 'counter-clockwise' : 'clockwise');
            if (!player.isAI) {
                setShowSuitPicker(true);
                return; // Wait for suit selection
            } else {
                // AI picks suit randomly or strategically
                setActiveSuit(['H', 'D', 'C', 'S'][Math.floor(Math.random() * 4)] as Suit);
            }
        } else if (card.rank === '7') {
            // Skip logic handled in nextTurn
        }

        if (newPlayers[playerIdx].cards.length === 0) {
            handleRoundEnd(playerIdx);
            return;
        }

        nextTurn(card.rank === '7');
    };

    const nextTurn = (skip = false) => {
        const step = direction === 'clockwise' ? 1 : -1;
        let next = (currentTurn + step + (skip ? step : 0) + players.length) % players.length;
        
        // Ensure we don't land on an eliminated player
        while (players[next].isEliminated) {
            next = (next + step + players.length) % players.length;
        }
        
        setCurrentTurn(next);
    };

    const handleRoundEnd = async (winnerIdx: number) => {
        const winner = players[winnerIdx];
        addLog(`Round Winner: ${winner.name}`);
        
        // Find loser (most cards)
        let maxCards = -1;
        let loserIdx = -1;
        players.forEach((p, i) => {
            if (!p.isEliminated && p.cards.length > maxCards) {
                maxCards = p.cards.length;
                loserIdx = i;
            }
        });

        const newPlayers = [...players];
        newPlayers[winnerIdx].score += 1;
        
        if (players.filter(p => !p.isEliminated).length > 2) {
            newPlayers[loserIdx].isEliminated = true;
            toast({ title: "Elimination!", description: `${players[loserIdx].name} was eliminated with ${maxCards} cards.` });
            setPlayers(newPlayers);
            setPhase('roundResults');
        } else {
            // Tournament Winner
            newPlayers[winnerIdx].score += 2;
            setPlayers(newPlayers);
            setWinner(winner.name);
            setPhase('tournamentResults');
            saveGameRecord(newPlayers[winnerIdx]);
        }
    };

    const saveGameRecord = async (finalWinner: Player) => {
        if (!user || !firestore) return;
        const duration = Math.floor((Date.now() - gameStartTime.current) / 1000);
        await setDoc(doc(collection(firestore, 'lastcard_games')), {
            gameMode: mode === 'solo' ? 'solo' : 'multiplayer',
            playerCount,
            cardCount,
            difficulty,
            winner: { userId: finalWinner.id, displayName: finalWinner.name, finalScore: finalWinner.score },
            duration,
            createdAt: serverTimestamp()
        });
    };

    // AI Turn Effect
    useEffect(() => {
        if (phase === 'playing' && players[currentTurn]?.isAI) {
            const timer = setTimeout(() => {
                const ai = players[currentTurn];
                const top = discardPile[discardPile.length - 1];
                const playableIdx = ai.cards.findIndex(c => isPlayable(c, top, activeSuit!, penaltyStack));

                if (playableIdx !== -1) {
                    executeMove(currentTurn, playableIdx);
                } else {
                    // Must draw
                    let currentDeck = [...deck];
                    if (currentDeck.length === 0) {
                        handleReshuffle();
                    } else {
                        const drawn = currentDeck.pop()!;
                        const newPlayers = [...players];
                        newPlayers[currentTurn].cards.push(drawn);
                        setDeck(currentDeck);
                        setPlayers(newPlayers);
                        addLog(`${ai.name} drew a card`);
                        nextTurn();
                    }
                }
            }, 1500);
            return () => clearTimeout(timer);
        }
    }, [currentTurn, phase, players, deck, activeSuit, penaltyStack]);

    // --- UI RENDERERS ---

    if (phase === 'setup') {
        const totalCardsNeeded = playerCount * cardCount + 1;
        const isValid = totalCardsNeeded <= 54;

        return (
            <div className="container max-w-4xl mx-auto py-12 px-4 pb-24 text-center space-y-12 animate-in fade-in">
                <Button variant="ghost" onClick={() => router.push('/gaming')} className="mb-4"><ArrowLeft className="mr-2 h-4 w-4" /> Gaming Hub</Button>
                <div className="space-y-4">
                    <h1 className="text-6xl font-black italic uppercase tracking-tighter text-primary">Last Card</h1>
                    <p className="text-muted-foreground uppercase tracking-[0.2em] text-xs font-bold">The Strategic Card Duel</p>
                </div>

                <div className="grid md:grid-cols-2 gap-8 text-left">
                    <CardContainer className="rounded-[2.5rem] border-2 border-primary/10">
                        <CardHeader>
                            <CardTitle className="text-xl uppercase italic font-black tracking-tighter">1. Match Rules</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-3">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Hand Size</Label>
                                <div className="flex gap-2">
                                    {[4, 5, 6].map(num => (
                                        <Button key={num} variant={cardCount === num ? 'default' : 'outline'} onClick={() => setCardCount(num)} className="flex-1 rounded-xl">
                                            {num} Cards
                                        </Button>
                                    ))}
                                </div>
                                <p className="text-[10px] italic opacity-60">More cards = longer game duration.</p>
                            </div>
                            <div className="space-y-3">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Game Mode</Label>
                                <div className="flex gap-2">
                                    <Button variant={mode === 'solo' ? 'default' : 'outline'} onClick={() => setMode('solo')} className="flex-1 rounded-xl gap-2">
                                        <Brain className="h-4 w-4"/> vs AI
                                    </Button>
                                    <Button variant={mode === 'multiplayer' ? 'default' : 'outline'} onClick={() => setMode('multiplayer')} className="flex-1 rounded-xl gap-2">
                                        <Users className="h-4 w-4"/> Friends
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </CardContainer>

                    <CardContainer className="rounded-[2.5rem] border-2 border-primary/10">
                        <CardHeader>
                            <CardTitle className="text-xl uppercase italic font-black tracking-tighter">2. Player Count</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-2 gap-3">
                                {[2, 3, 4, 5].map(num => (
                                    <Button key={num} variant={playerCount === num ? 'default' : 'outline'} onClick={() => setPlayerCount(num)} className="rounded-xl h-14 text-lg font-black">
                                        {num === 2 ? '1 v 1' : `1 v ${num-1}`}
                                    </Button>
                                ))}
                            </div>
                            
                            {!isValid && (
                                <Alert variant="destructive" className="rounded-2xl border-2">
                                    <AlertCircle className="h-4 w-4" />
                                    <AlertTitle className="text-xs font-black">UNWINNABLE SETUP</AlertTitle>
                                    <AlertDescription className="text-[10px]">
                                        {totalCardsNeeded} cards needed but deck has only 54. Choose fewer cards or players.
                                    </AlertDescription>
                                </Alert>
                            )}
                        </CardContent>
                        <CardFooter>
                            <Button className="w-full h-14 rounded-2xl text-lg font-black italic uppercase tracking-widest shadow-xl" disabled={!mode || !isValid} onClick={initializeGame}>
                                Start Duel
                            </Button>
                        </CardFooter>
                    </CardContainer>
                </div>
            </div>
        );
    }

    if (phase === 'shuffling') {
        return (
            <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
                <div className="relative group perspective-1000">
                    <div className="w-32 h-48 bg-blue-600 rounded-xl border-4 border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.5)] animate-shuffle-stack">
                        <div className="absolute inset-0 bg-white/5 flex items-center justify-center">
                            <div className="h-20 w-20 rounded-full border-4 border-dashed border-white/20" />
                        </div>
                    </div>
                    <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 whitespace-nowrap">
                        <p className="text-xl font-black italic uppercase text-primary animate-pulse tracking-widest">Shuffling Deck...</p>
                    </div>
                </div>
                <style jsx>{`
                    .perspective-1000 { perspective: 1000px; }
                    @keyframes shuffle {
                        0%, 100% { transform: rotateY(0deg) scale(1); opacity: 1; }
                        50% { transform: rotateY(360deg) scale(1.1); opacity: 0.5; }
                    }
                    .animate-shuffle-stack {
                        animation: shuffle 0.8s ease-in-out infinite;
                    }
                `}</style>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 flex flex-col p-4 pb-24 overflow-hidden relative select-none text-white">
            <header className="flex items-center justify-between py-2 border-b border-white/10 mb-4 z-10 bg-slate-950/80 backdrop-blur-md">
                <Button variant="ghost" onClick={() => router.back()} className="text-white"><ArrowLeft className="mr-2 h-4" /> Quit</Button>
                <div className="text-center">
                    <h2 className="text-xl font-black italic uppercase tracking-tighter text-primary">Last Card Duel</h2>
                </div>
                <div className="bg-primary/10 px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-primary border border-primary/20">
                    Mode: {mode === 'solo' ? 'Solo' : 'Multi'}
                </div>
            </header>

            {/* SECTION 1: Opponents */}
            <div className="grid grid-cols-2 gap-4 mb-6">
                {players.slice(1).map((ai, i) => (
                    <div key={ai.id} className={cn(
                        "flex flex-col items-center p-3 rounded-2xl transition-all duration-500 relative",
                        ai.isEliminated ? "opacity-20 grayscale" : (currentTurn === i + 1 ? "bg-primary/10 ring-2 ring-primary/40 scale-105 shadow-2xl" : "opacity-60")
                    )}>
                        <p className="text-[10px] font-black uppercase tracking-widest mb-2">{ai.name}</p>
                        <div className="flex -space-x-4 mb-2 overflow-hidden px-4">
                            {ai.cards.map((_, idx) => (
                                <div key={idx} className="w-8 h-12 bg-blue-700 rounded-md border border-white/20 shadow-lg shrink-0 transform hover:translate-y-[-4px] transition-transform" />
                            ))}
                        </div>
                        <Badge variant={currentTurn === i + 1 ? 'secondary' : 'outline'} className={cn("text-[8px] font-bold uppercase", currentTurn === i + 1 && "bg-amber-500 text-black animate-pulse")}>
                            {ai.isEliminated ? 'Eliminated' : (currentTurn === i + 1 ? 'Thinking...' : `${ai.cards.length} Cards`)}
                        </Badge>
                        {dealingTo === ai.name && <p className="absolute -top-4 text-[10px] font-black text-primary animate-bounce">Dealing...</p>}
                    </div>
                ))}
            </div>

            {/* SECTION 2: Play Log */}
            <ScrollArea className="w-full whitespace-nowrap mb-6 h-10">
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
            <div className="flex-1 grid grid-cols-3 gap-4 items-center mb-8 bg-slate-900/40 rounded-[3rem] border border-white/5 p-4 shadow-inner relative">
                {/* Draw Pile */}
                <div className="flex flex-col items-center gap-2 cursor-pointer group" onClick={handleDraw}>
                    <p className={cn("text-[9px] font-black uppercase transition-colors", deck.length <= 5 ? "text-amber-500" : "text-muted-foreground")}>
                        {deck.length} left
                    </p>
                    <div className="w-20 h-28 bg-blue-900/80 rounded-xl border-2 border-dashed border-white/20 flex flex-col items-center justify-center transition-all group-hover:border-primary/50 group-active:scale-95 shadow-2xl relative overflow-hidden">
                        <Plus className="h-6 w-6 opacity-40 text-white" />
                        <p className="text-[8px] font-black uppercase text-center mt-2 px-2 opacity-60 text-white">Draw / Tap</p>
                    </div>
                </div>

                {/* Game Info */}
                <div className="flex flex-col items-center gap-3">
                     <Badge className={cn("h-8 px-4 rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl", currentTurn === 0 ? "bg-green-500" : "bg-amber-500 text-black")}>
                        {currentTurn === 0 ? 'Your Turn' : `${players[currentTurn]?.name}'s Turn`}
                    </Badge>
                    <div className="flex flex-col items-center gap-1">
                         <div className={cn("text-[9px] font-black uppercase transition-all duration-700 flex items-center gap-1", direction === 'clockwise' ? 'rotate-0' : 'rotate-180')}>
                            <RefreshCcw className="h-3 w-3" /> {direction}
                         </div>
                         {activeSuit && (
                            <Badge variant="outline" className={cn("h-10 px-4 rounded-xl text-xl gap-2", (activeSuit === 'H' || activeSuit === 'D') ? 'text-red-500 border-red-500/20' : 'text-slate-900 bg-white border-white/10')}>
                                {SUIT_SYMBOLS[activeSuit]} <span className="text-[10px] font-black">{activeSuit}</span>
                            </Badge>
                         )}
                    </div>
                    {penaltyBanner && (
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-red-600 text-white px-8 py-3 rounded-full font-black italic uppercase text-lg shadow-2xl animate-bounce z-50 ring-4 ring-white/20">
                            {penaltyBanner}
                        </div>
                    )}
                </div>

                {/* Discard Pile */}
                <div className="flex items-center justify-center">
                    <div className="relative w-20 h-28">
                        {discardPile.slice(-3).map((card, i) => (
                            <CardUI 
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
                    <Badge variant="outline" className="text-[10px] border-primary/20 text-primary">{players[0]?.cards.length} Cards</Badge>
                </div>
                <ScrollArea className="w-full whitespace-nowrap pb-4">
                    <div className="flex gap-3 px-1 h-44 items-end">
                        {players[0]?.cards.map((card, i) => {
                            const playable = isPlayable(card, discardPile[discardPile.length-1], activeSuit!, penaltyStack);
                            return (
                                <CardUI 
                                    key={card.id} 
                                    card={card} 
                                    className={cn(
                                        "transition-all duration-300",
                                        selectedCardIdx === i && "-translate-y-8 ring-4 ring-blue-500 shadow-2xl",
                                        !playable && currentTurn === 0 && "opacity-45 grayscale cursor-not-allowed",
                                        playable && currentTurn === 0 && "cursor-pointer hover:-translate-y-4 shadow-xl"
                                    )}
                                    onClick={() => currentTurn === 0 && playable && setSelectedCardIdx(i)}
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
                    disabled={selectedCardIdx === null || currentTurn !== 0} 
                    className="h-14 rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl bg-blue-600 hover:bg-blue-500"
                    onClick={() => selectedCardIdx !== null && handlePlayCard(selectedCardIdx)}
                >
                    Play {selectedCardIdx !== null ? `${players[0].cards[selectedCardIdx].rank}${SUIT_SYMBOLS[players[0].cards[selectedCardIdx].suit]}` : 'Selected'}
                </Button>
                <Button 
                    disabled={currentTurn !== 0 || players[0].cards.some(c => isPlayable(c, discardPile[discardPile.length-1], activeSuit!, penaltyStack))} 
                    variant="outline"
                    className="h-14 rounded-2xl text-xs font-black uppercase tracking-widest border-white/20"
                    onClick={handleDraw}
                >
                    Draw Card
                </Button>
                
                {/* Last Card / Catch buttons would be added here logic-bound */}
            </div>

            {/* SECTION 6: Suit Picker */}
            {showSuitPicker && (
                <div className="fixed bottom-24 left-4 right-4 z-50 p-6 bg-slate-900 rounded-[2rem] border-2 border-primary/20 shadow-2xl animate-in slide-in-from-bottom-4">
                    <p className="text-center text-[10px] font-black uppercase tracking-widest mb-4 opacity-60">Pick Active Suit</p>
                    <div className="grid grid-cols-4 gap-4">
                        {(['H', 'D', 'C', 'S'] as Suit[]).map(s => (
                            <Button 
                                key={s} 
                                variant="outline" 
                                className={cn("h-16 text-3xl rounded-2xl", (s === 'H' || s === 'D') ? 'text-red-500 border-red-500/20' : 'text-white border-white/10')}
                                onClick={() => { setActiveSuit(s); setShowSuitPicker(false); nextTurn(); }}
                            >
                                {SUIT_SYMBOLS[s]}
                            </Button>
                        ))}
                    </div>
                </div>
            )}

            {/* Tournament Result Overlay */}
            {winner && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-6 animate-in fade-in">
                    <CardContainer className="max-w-sm w-full bg-slate-900 p-12 text-center space-y-8 rounded-[3rem] border-4 border-primary/20 shadow-2xl">
                        <Trophy className="h-24 w-24 mx-auto text-yellow-400 animate-bounce" />
                        <h2 className="text-5xl font-black italic uppercase tracking-tighter">{winner === (user?.displayName || 'You') ? 'VICTORY!' : 'DEFEAT'}</h2>
                        <p className="text-muted-foreground font-medium uppercase tracking-widest text-xs">{winner} is the Tournament Champion.</p>
                        <Button size="lg" className="w-full h-16 rounded-full text-xl bg-primary" onClick={() => window.location.reload()}>Play Again</Button>
                    </CardContainer>
                </div>
            )}
        </div>
    );
}

function CardUI({ card, className, style, onClick }: { card: Card, className?: string, style?: React.CSSProperties, onClick?: () => void }) {
    const isRed = card.suit === 'H' || card.suit === 'D';
    const isJoker = card.rank === 'Joker';
    
    return (
        <div 
            onClick={onClick}
            style={style}
            className={cn(
                "rounded-xl shadow-xl flex flex-col items-center justify-between py-2 border-2 w-24 h-36 shrink-0 select-none",
                isJoker ? "bg-slate-200 border-amber-300 text-amber-700" : "bg-white",
                !isJoker && (isRed ? "text-red-600 border-red-100" : "text-slate-900 border-slate-100"),
                card.rank === 'J' && "border-dashed border-primary/50",
                className
            )}
        >
            <div className="w-full px-2 flex justify-start font-black text-xs leading-none">
                {isJoker ? 'JKR' : `${card.rank}${SUIT_SYMBOLS[card.suit]}`}
            </div>
            
            <div className={cn("font-black", isJoker ? "text-4xl" : "text-5xl")}>
                {isJoker ? '🤡' : SUIT_SYMBOLS[card.suit]}
            </div>
            
            <div className="w-full px-2 flex justify-end font-black text-xs leading-none rotate-180">
                {isJoker ? 'JKR' : `${card.rank}${SUIT_SYMBOLS[card.suit]}`}
            </div>
        </div>
    );
}
