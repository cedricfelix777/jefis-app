
'use client';

import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card as CardContainer, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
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
    AlertCircle,
    Volume2,
    VolumeX,
    Vibrate
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFirebase } from '@/firebase';
import { doc, setDoc, collection, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Card, Suit, createDeck, shuffle, isPlayable, SUIT_SYMBOLS } from '@/lib/last-card-logic';
import { useLocalStorage } from '@/hooks/use-local-storage';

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

const LEVEL_BGS: Record<string, string> = {
    simple: 'https://images.unsplash.com/photo-1466781783364-391eaf39626c?q=80&w=1600', // Flowers
    medium: 'https://images.unsplash.com/photo-1433086566608-5732f1b7027d?q=80&w=1600', // Waterfall
    hard: 'https://images.unsplash.com/photo-1473580044384-7ba9967e16a0?q=80&w=1600',   // Desert
};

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
    const [difficulty, setDifficulty] = useState<'simple' | 'medium' | 'hard'>('simple');
    const [level, setLevel] = useState(1);

    // Sensory State
    const [soundEnabled, setSoundEnabled] = useLocalStorage('game-sound', true);
    const [hapticsEnabled, setHapticsEnabled] = useLocalStorage('game-haptics', true);

    // Game Engine State
    const [deck, setDeck] = useState<Card[]>([]);
    const [discardPile, setDiscardPile] = useState<Card[]>([]);
    const [players, setPlayers] = useState<Player[]>([]);
    const [currentTurn, setCurrentTurn] = useState(0);
    const [direction, setDirection] = useState<'clockwise' | 'counter-clockwise'>('clockwise');
    const [activeSuit, setActiveSuit] = useState<Suit | null>(null);
    const [penaltyStack, setPenaltyStack] = useState(0);
    const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
    const [showSuitPicker, setShowSuitPicker] = useState(false);
    const [winner, setWinner] = useState<string | null>(null);
    
    // Animation State
    const [isDealing, setIsDealing] = useState(false);
    const [dealtCount, setDealtCount] = useState(0);
    const [dealingTo, setDealingTo] = useState<string>('');

    const gameStartTime = useRef(Date.now());

    // --- SENSORY HELPERS ---
    const playSound = useCallback((type: 'play' | 'shuffle' | 'penalty' | 'win' | 'draw') => {
        if (!soundEnabled || typeof window === 'undefined') return;
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        
        switch(type) {
            case 'play':
                osc.frequency.setValueAtTime(440, audioCtx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.1);
                gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
                break;
            case 'draw':
                osc.frequency.setValueAtTime(220, audioCtx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(110, audioCtx.currentTime + 0.1);
                gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
                break;
            case 'penalty':
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(100, audioCtx.currentTime);
                gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
                break;
            case 'win':
                osc.frequency.setValueAtTime(523.25, audioCtx.currentTime);
                osc.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.1);
                osc.frequency.setValueAtTime(783.99, audioCtx.currentTime + 0.2);
                gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
                break;
        }

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.5);
    }, [soundEnabled]);

    const vibrate = useCallback((pattern: number | number[]) => {
        if (hapticsEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
            navigator.vibrate(pattern);
        }
    }, [hapticsEnabled]);

    // --- GAME ACTIONS ---
    const initializeGame = async () => {
        const totalNeeded = playerCount * cardCount + 1;
        if (totalNeeded > 54) return;

        setPhase('shuffling');
        playSound('shuffle');
        vibrate([50, 50, 50]);

        setTimeout(() => {
            const fullDeck = createDeck();
            const newPlayers: Player[] = [];
            newPlayers.push({
                id: user?.uid || 'player-1',
                name: user?.displayName || 'You',
                isAI: false,
                cards: [],
                score: 0,
                isEliminated: false,
                lastCardCalled: false
            });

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
        }, 2500);
    };

    const dealCards = async (currentDeck: Card[], currentPlayers: Player[]) => {
        setIsDealing(true);
        let tempDeck = [...currentDeck];
        let tempPlayers = currentPlayers.map(p => ({ ...p, cards: [] }));
        let count = 0;

        for (let i = 0; i < cardCount; i++) {
            for (let j = 0; j < tempPlayers.length; j++) {
                if (tempPlayers[j].isEliminated) continue;
                setDealingTo(tempPlayers[j].name);
                const card = tempDeck.pop()!;
                tempPlayers[j].cards.push(card);
                count++;
                setDealtCount(count);
                setPlayers([...tempPlayers]);
                setDeck([...tempDeck]);
                playSound('draw');
                await new Promise(r => setTimeout(r, 300));
            }
        }

        const starter = tempDeck.pop()!;
        setDiscardPile([starter]);
        setActiveSuit(starter.suit);
        setDeck(tempDeck);
        setIsDealing(false);
        setPhase('playing');
    };

    const handleDraw = () => {
        if (phase !== 'playing' || currentTurn !== 0 || isDealing) return;
        
        let currentDeck = [...deck];
        if (currentDeck.length === 0) {
            reshuffle();
            return;
        }

        const drawn = currentDeck.pop()!;
        const updatedPlayers = [...players];
        updatedPlayers[0].cards.push(drawn);
        updatedPlayers[0].lastCardCalled = false;

        setDeck(currentDeck);
        setPlayers(updatedPlayers);
        playSound('draw');
        vibrate(30);
        nextTurn();
    };

    const reshuffle = () => {
        if (discardPile.length < 2) return;
        const top = discardPile[discardPile.length - 1];
        const toShuffle = discardPile.slice(0, -1);
        setDeck(shuffle(toShuffle));
        setDiscardPile([top]);
        toast({ title: "Deck Reshuffled! ♻️", variant: "default" });
    };

    const handleToggleSelect = (idx: number) => {
        if (currentTurn !== 0 || isDealing) return;
        setSelectedIndices(prev => 
            prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]
        );
        vibrate(20);
    };

    const handlePlaySelected = () => {
        if (selectedIndices.length === 0) return;
        
        const top = discardPile[discardPile.length - 1];
        const selectedCards = selectedIndices.map(i => players[0].cards[i]);

        // Validation for multi-play: all must share rank, and first must match top
        const first = selectedCards[0];
        const allSameRank = selectedCards.every(c => c.rank === first.rank);
        const validFirst = isPlayable(first, top, activeSuit!, penaltyStack);

        if (!allSameRank || !validFirst) {
            vibrate([30, 20, 30]);
            toast({ variant: "destructive", title: "Invalid Play Set" });
            return;
        }

        executeMove(0, selectedIndices);
    };

    const executeMove = (playerIdx: number, cardIndices: number[]) => {
        const player = players[playerIdx];
        const playedCards = cardIndices.map(i => player.cards[i]);
        const lastPlayed = playedCards[playedCards.length - 1];
        
        const newPlayers = [...players];
        newPlayers[playerIdx].cards = player.cards.filter((_, i) => !cardIndices.includes(i));
        
        setPlayers(newPlayers);
        setDiscardPile(prev => [...prev, ...playedCards]);
        setActiveSuit(lastPlayed.suit);
        setSelectedIndices([]);
        playSound('play');
        vibrate(50);

        // Simple Rule Engine
        if (lastPlayed.rank === '2') {
            setPenaltyStack(prev => prev + (2 * playedCards.length));
            playSound('penalty');
            toast({ title: `${player.name} added +${2 * playedCards.length} penalty!` });
        } else if (lastPlayed.rank === 'Joker') {
            setPenaltyStack(prev => prev + 5);
            playSound('penalty');
        } else if (lastPlayed.rank === '8') {
            setDirection(prev => prev === 'clockwise' ? 'counter-clockwise' : 'clockwise');
            if (!player.isAI) {
                setShowSuitPicker(true);
                return;
            } else {
                setActiveSuit(['H', 'D', 'C', 'S'][Math.floor(Math.random() * 4)] as Suit);
            }
        }

        if (newPlayers[playerIdx].cards.length === 0) {
            handleRoundEnd(playerIdx);
            return;
        }

        nextTurn(lastPlayed.rank === '7');
    };

    const nextTurn = (skip = false) => {
        const step = direction === 'clockwise' ? 1 : -1;
        let next = (currentTurn + step + (skip ? step : 0) + players.length) % players.length;
        while (players[next].isEliminated) {
            next = (next + step + players.length) % players.length;
        }
        setCurrentTurn(next);
    };

    const handleRoundEnd = (winnerIdx: number) => {
        const winPlayer = players[winnerIdx];
        playSound('win');
        vibrate([100, 50, 100, 50, 100]);
        
        const newPlayers = [...players];
        newPlayers[winnerIdx].score += 1;

        if (players.filter(p => !p.isEliminated).length > 2) {
            let max = -1, loserIdx = -1;
            players.forEach((p, i) => {
                if (!p.isEliminated && p.cards.length > max) {
                    max = p.cards.length;
                    loserIdx = i;
                }
            });
            newPlayers[loserIdx].isEliminated = true;
            setPlayers(newPlayers);
            setPhase('roundResults');
        } else {
            setWinner(winPlayer.name);
            setPhase('tournamentResults');
        }
    };

    // --- INSTANT AI LOGIC ---
    useEffect(() => {
        if (phase === 'playing' && players[currentTurn]?.isAI) {
            const ai = players[currentTurn];
            const top = discardPile[discardPile.length - 1];
            
            // 1. Check for suit match
            let foundIdx = ai.cards.findIndex(c => c.suit === activeSuit && isPlayable(c, top, activeSuit!, penaltyStack));
            // 2. Check for rank match
            if (foundIdx === -1) foundIdx = ai.cards.findIndex(c => c.rank === top.rank && isPlayable(c, top, activeSuit!, penaltyStack));
            // 3. Joker check
            if (foundIdx === -1) foundIdx = ai.cards.findIndex(c => c.rank === 'Joker');

            if (foundIdx !== -1) {
                executeMove(currentTurn, [foundIdx]);
            } else {
                if (deck.length === 0) reshuffle();
                else {
                    const drawn = [...deck].pop()!;
                    const newPlayers = [...players];
                    newPlayers[currentTurn].cards.push(drawn);
                    setDeck(prev => prev.slice(0, -1));
                    setPlayers(newPlayers);
                    playSound('draw');
                    nextTurn();
                }
            }
        }
    }, [currentTurn, phase]);

    // --- RENDERERS ---
    if (phase === 'setup') {
        return (
            <div className="container max-w-4xl mx-auto py-12 px-4 pb-24 text-center space-y-12 animate-in fade-in">
                <Button variant="ghost" onClick={() => router.push('/gaming')} className="mb-4"><ArrowLeft className="mr-2 h-4 w-4" /> Gaming Hub</Button>
                <h1 className="text-6xl font-black italic uppercase tracking-tighter text-primary">Last Card</h1>

                <div className="grid md:grid-cols-2 gap-8 text-left">
                    <CardContainer className="rounded-[2.5rem] border-2">
                        <CardHeader><CardTitle className="text-xl uppercase italic font-black">1. Duel Config</CardTitle></CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-3">
                                <Label className="text-[10px] font-black uppercase opacity-60">Hand Size</Label>
                                <div className="flex gap-2">
                                    {[4, 5, 6].map(n => <Button key={n} variant={cardCount === n ? 'default' : 'outline'} onClick={() => setCardCount(n)} className="flex-1 rounded-xl">{n} Cards</Button>)}
                                </div>
                            </div>
                            <div className="space-y-3">
                                <Label className="text-[10px] font-black uppercase opacity-60">Game Mode</Label>
                                <div className="flex gap-2">
                                    <Button variant={mode === 'solo' ? 'default' : 'outline'} onClick={() => setMode('solo')} className="flex-1 rounded-xl gap-2"><Brain className="h-4 w-4"/> vs AI</Button>
                                    <Button variant={mode === 'multiplayer' ? 'default' : 'outline'} onClick={() => setMode('multiplayer')} className="flex-1 rounded-xl gap-2"><Users className="h-4 w-4"/> Friends</Button>
                                </div>
                            </div>
                        </CardContent>
                    </CardContainer>

                    <CardContainer className="rounded-[2.5rem] border-2">
                        <CardHeader><CardTitle className="text-xl uppercase italic font-black">2. Sensory & Start</CardTitle></CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-2 gap-3">
                                {[2, 3, 4, 5].map(n => <Button key={n} variant={playerCount === n ? 'default' : 'outline'} onClick={() => setPlayerCount(n)} className="rounded-xl h-14 text-lg font-black">{n === 2 ? '1 v 1' : `1 v ${n-1}`}</Button>)}
                            </div>
                            <div className="flex items-center justify-around bg-muted/40 p-3 rounded-2xl">
                                <Button variant="ghost" size="sm" onClick={() => setSoundEnabled(!soundEnabled)} className={cn(soundEnabled ? "text-primary" : "text-muted-foreground")}>
                                    {soundEnabled ? <Volume2 className="h-5 w-5"/> : <VolumeX className="h-5 w-5"/>}
                                </Button>
                                <Button variant="ghost" size="sm" onClick={() => setHapticsEnabled(!hapticsEnabled)} className={cn(hapticsEnabled ? "text-primary" : "text-muted-foreground")}>
                                    <Vibrate className="h-5 w-5"/>
                                </Button>
                            </div>
                        </CardContent>
                        <CardFooter><Button className="w-full h-14 rounded-2xl text-lg font-black uppercase shadow-xl" disabled={!mode} onClick={initializeGame}>Deal Cards</Button></CardFooter>
                    </CardContainer>
                </div>
            </div>
        );
    }

    if (phase === 'shuffling') {
        return (
            <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
                <div className="w-32 h-48 bg-blue-600 rounded-xl border-4 border-white/20 shadow-2xl animate-bounce">
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Loader2 className="h-10 w-10 text-white animate-spin" />
                    </div>
                </div>
                <p className="mt-8 text-xl font-black italic uppercase text-primary animate-pulse tracking-widest">Shuffling Deck...</p>
            </div>
        );
    }

    const currentBg = difficulty === 'hard' ? LEVEL_BGS.hard : difficulty === 'medium' ? LEVEL_BGS.medium : LEVEL_BGS.simple;

    return (
        <div 
            className="min-h-screen flex flex-col p-4 pb-24 overflow-hidden relative select-none text-white bg-cover bg-center transition-all duration-1000"
            style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url(${currentBg})` }}
        >
            <header className="flex items-center justify-between py-2 border-b border-white/10 mb-4 z-10">
                <Button variant="ghost" onClick={() => router.back()} className="text-white"><ArrowLeft className="mr-2 h-4" /> Quit</Button>
                <div className="bg-primary/10 px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-primary border border-primary/20">
                    {mode === 'solo' ? 'Solo Marathon' : 'Online Room'}
                </div>
            </header>

            {/* SECTION: Opponents */}
            <div className="grid grid-cols-2 gap-4 mb-6">
                {players.slice(1).map((p, i) => (
                    <div key={p.id} className={cn(
                        "flex flex-col items-center p-3 rounded-2xl transition-all duration-500",
                        p.isEliminated ? "opacity-20 grayscale" : (currentTurn === i + 1 ? "bg-primary/20 scale-105" : "opacity-60")
                    )}>
                        <p className="text-[10px] font-black uppercase tracking-widest mb-2">{p.name}</p>
                        <div className="flex -space-x-4 mb-2">
                            {p.cards.map((_, idx) => (
                                <div key={idx} className="w-8 h-12 bg-blue-800 rounded-md border border-white/10 shadow-lg" />
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {/* SECTION: Center Table */}
            <div className="flex-1 grid grid-cols-3 gap-4 items-center mb-8 bg-black/40 rounded-[3rem] border border-white/5 p-4 shadow-inner relative">
                <div className="flex flex-col items-center gap-2 cursor-pointer" onClick={handleDraw}>
                    <p className="text-[9px] font-black uppercase opacity-60">{deck.length} left</p>
                    <div className="w-20 h-28 bg-blue-900/60 rounded-xl border-2 border-dashed border-white/20 flex items-center justify-center hover:border-primary/50 transition-all">
                        <Plus className="h-6 w-6 opacity-40" />
                    </div>
                </div>

                <div className="flex flex-col items-center gap-3">
                     <Badge className={cn("h-8 px-4 rounded-full text-[10px] font-black uppercase", currentTurn === 0 ? "bg-green-500" : "bg-amber-500")}>
                        {currentTurn === 0 ? 'Your Turn' : 'AI Play'}
                    </Badge>
                    {activeSuit && (
                        <div className={cn("text-5xl drop-shadow-xl", (activeSuit === 'H' || activeSuit === 'D') ? 'text-red-500' : 'text-white')}>
                            {SUIT_SYMBOLS[activeSuit]}
                        </div>
                    )}
                </div>

                <div className="flex items-center justify-center">
                    <div className="relative w-20 h-28">
                        {discardPile.slice(-3).map((card, i) => (
                            <div 
                                key={card.id} 
                                className={cn(
                                    "absolute inset-0 rounded-xl shadow-2xl flex flex-col items-center justify-between py-2 border-2",
                                    (card.suit === 'H' || card.suit === 'D') ? "bg-white text-red-600 border-red-100" : "bg-white text-slate-900 border-slate-100"
                                )}
                                style={{ transform: `translate(${i * 3}px, ${i * -3}px) rotate(${i * 2}deg)`, zIndex: i }}
                            >
                                <span className="font-black text-xs">{card.rank === 'Joker' ? 'JK' : card.rank}</span>
                                <span className="text-2xl">{SUIT_SYMBOLS[card.suit]}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* SECTION: Player Hand */}
            <div className="space-y-4">
                <p className="text-[10px] font-black uppercase tracking-widest text-center opacity-40">Your Hand</p>
                <ScrollArea className="w-full whitespace-nowrap pb-4">
                    <div className="flex gap-3 px-1 h-40 items-end">
                        {players[0]?.cards.map((card, i) => (
                            <div 
                                key={card.id} 
                                onClick={() => handleToggleSelect(i)}
                                className={cn(
                                    "rounded-xl shadow-xl flex flex-col items-center justify-between py-2 border-2 w-24 h-36 shrink-0 transition-all duration-300",
                                    selectedIndices.includes(i) ? "-translate-y-6 ring-4 ring-blue-500 bg-blue-50 border-blue-200" : "bg-white hover:-translate-y-4",
                                    (card.suit === 'H' || card.suit === 'D') ? "text-red-600" : "text-slate-900"
                                )}
                            >
                                <span className="font-black text-xs">{card.rank === 'Joker' ? 'JK' : card.rank}</span>
                                <span className="text-4xl">{SUIT_SYMBOLS[card.suit]}</span>
                                <span className="font-black text-xs rotate-180">{card.rank === 'Joker' ? 'JK' : card.rank}</span>
                            </div>
                        ))}
                    </div>
                    <ScrollBar orientation="horizontal" />
                </ScrollArea>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-4">
                <Button 
                    disabled={selectedIndices.length === 0 || currentTurn !== 0} 
                    className="h-14 rounded-2xl text-xs font-black uppercase bg-blue-600 hover:bg-blue-500 shadow-xl"
                    onClick={handlePlaySelected}
                >
                    {selectedIndices.length > 1 ? `Play ${selectedIndices.length} Cards` : 'Play Card'}
                </Button>
                <Button 
                    disabled={currentTurn !== 0 || isDealing} 
                    variant="outline"
                    className="h-14 rounded-2xl text-xs font-black uppercase border-white/20"
                    onClick={handleDraw}
                >
                    Draw Card
                </Button>
            </div>

            {winner && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-6 animate-in fade-in">
                    <CardContainer className="max-w-sm w-full bg-slate-900 p-12 text-center space-y-8 rounded-[3rem] border-4 border-primary/20 shadow-2xl">
                        <Trophy className="h-24 w-24 mx-auto text-yellow-400 animate-bounce" />
                        <h2 className="text-5xl font-black italic uppercase tracking-tighter text-white">VICTORY!</h2>
                        <p className="text-muted-foreground font-medium uppercase tracking-widest text-xs">{winner} IS CHAMPION</p>
                        <Button size="lg" className="w-full h-16 rounded-full text-xl bg-primary" onClick={() => window.location.reload()}>Next Level</Button>
                    </CardContainer>
                </div>
            )}
        </div>
    );
}

