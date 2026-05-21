'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { doc, onSnapshot, updateDoc, serverTimestamp, setDoc, Unsubscribe } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card as CardContainer, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, ArrowLeft, Trophy, Zap, RotateCcw, Layers, Hand, Settings2, UserPlus, Check, Copy, Bot, ShieldCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Card as CardType, Suit, isPlayable, SUIT_LABELS, createDeck, shuffle, SUIT_SYMBOLS } from '@/lib/last-card-logic';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { GameChat } from '@/components/game-chat';
import Link from 'next/link';
import { audioManager } from '@/lib/audio-manager';

export default function LastCardGameRoom({ params: paramsPromise }: { params: Promise<{ roomCode: string }> }) {
    const { roomCode } = React.use(paramsPromise);
    const searchParams = useSearchParams();
    const level = searchParams.get('level');
    const isSolo = roomCode === 'solo' || !!level;
    
    const { firestore, user, isUserLoading } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();

    const [game, setGame] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [copied, setCopied] = useState(false);
    
    // myId is 'you' in solo, or actual user uid in multiplayer
    const myId = isSolo ? 'you' : (user?.uid || '');

    useEffect(() => {
        if (!firestore || !roomCode) return;
        const col = isSolo ? 'last_card_solo' : 'lastcard_rooms';
        let unsubscribe: Unsubscribe;

        unsubscribe = onSnapshot(
            doc(firestore, col, roomCode), 
            (snapshot) => {
                if (snapshot.exists()) {
                    setGame(snapshot.data());
                } else {
                    setGame(null);
                    if (!isSolo) router.push('/gaming/last-card');
                }
                setIsLoading(false);
            },
            (error) => {
                console.warn("Last Card listener handled an error gracefully:", error);
                setIsLoading(false);
            }
        );

        return () => {
            if (typeof unsubscribe === 'function') {
                unsubscribe();
            }
        };
    }, [firestore, roomCode, isSolo, router]);

    const handleStartGame = async () => {
        if (!firestore || !game || !user?.uid) return;
        const deck = createDeck();
        const playerHands: Record<string, CardType[]> = {};
        
        const players = isSolo ? ['you', 'ai'] : game.playersJoined;
        players.forEach((pid: string) => {
            playerHands[pid] = deck.splice(0, 5);
        });

        // Ensure starter card isn't an action card
        let starterIdx = deck.findIndex(c => !['Joker', 'J', '2', '8', '7'].includes(c.rank));
        const starter = deck.splice(starterIdx === -1 ? 0 : starterIdx, 1)[0];

        const initialGameState = {
            deck,
            discardPile: [starter],
            playerHands,
            currentTurn: players[0],
            direction: 1,
            penaltyStack: 0,
            currentSuit: starter.suit,
            status: 'active'
        };

        const col = isSolo ? 'last_card_solo' : 'lastcard_rooms';
        await updateDoc(doc(firestore, col, roomCode), {
            status: 'active',
            gameState: initialGameState
        });
        audioManager.playSFX('click');
    };

    const playCard = async (card: CardType) => {
        if (!game || !game.gameState || !user?.uid || !firestore) return;
        const { gameState } = game;
        
        if (gameState.currentTurn !== myId) {
            toast({ variant: 'destructive', title: "Not your turn" });
            return;
        }

        const topCard = gameState.discardPile[gameState.discardPile.length - 1];
        if (!isPlayable(card, topCard, gameState.currentSuit, gameState.penaltyStack)) {
            toast({ variant: 'destructive', title: "Illegal Move", description: "Card must match suit or value." });
            return;
        }

        audioManager.playSFX('flip');
        const myHand = gameState.playerHands[myId].filter((c: CardType) => c.id !== card.id);
        const newDiscard = [...gameState.discardPile, card];
        
        // ACTION CARD LOGIC
        let nextPenalty = gameState.penaltyStack;
        if (card.rank === '2') nextPenalty += 2;
        if (card.rank === 'Joker') nextPenalty += 5;

        // Skip Logic (7)
        let skipCount = 1;
        if (card.rank === '7') skipCount = 2;

        // Reverse Logic (8)
        let nextDir = gameState.direction;
        if (card.rank === '8') nextDir *= -1;

        // Turn Advancement
        const players = isSolo ? ['you', 'ai'] : game.playersJoined;
        const myIdx = players.indexOf(myId);
        const nextIdx = (myIdx + (nextDir * skipCount) + players.length) % players.length;
        const nextTurn = players[nextIdx];

        const updates: any = {
            'gameState.playerHands': { ...gameState.playerHands, [myId]: myHand },
            'gameState.discardPile': newDiscard,
            'gameState.currentTurn': nextTurn,
            'gameState.direction': nextDir,
            'gameState.penaltyStack': nextPenalty,
            'gameState.currentSuit': card.suit
        };

        if (myHand.length === 0) {
            updates.status = 'finished';
            updates.winnerId = myId;
            audioManager.playSFX('victory');
        }

        const col = isSolo ? 'last_card_solo' : 'lastcard_rooms';
        await updateDoc(doc(firestore, col, roomCode), updates);
    };

    const drawCard = async () => {
        if (!game || !game.gameState || !user?.uid || !firestore) return;
        const { gameState } = game;
        if (gameState.currentTurn !== myId) return;

        audioManager.playSFX('click');
        const count = gameState.penaltyStack > 0 ? gameState.penaltyStack : 1;
        const newDeck = [...gameState.deck];
        
        const drawn = newDeck.splice(0, count);
        const myHand = [...(gameState.playerHands[myId] || []), ...drawn];

        // Move turn forward (no skips on draw)
        const players = isSolo ? ['you', 'ai'] : game.playersJoined;
        const myIdx = players.indexOf(myId);
        const nextIdx = (myIdx + gameState.direction + players.length) % players.length;

        const col = isSolo ? 'last_card_solo' : 'lastcard_rooms';
        await updateDoc(doc(firestore, col, roomCode), {
            'gameState.deck': newDeck,
            'gameState.playerHands': { ...gameState.playerHands, [myId]: myHand },
            'gameState.currentTurn': players[nextIdx],
            'gameState.penaltyStack': 0
        });
    };

    if (isUserLoading || isLoading) {
        return (
            <div className="h-screen flex flex-col items-center justify-center bg-green-950 gap-4">
                <Loader2 className="animate-spin text-white h-10 w-10" />
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white opacity-40">Syncing Table</p>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="h-screen flex items-center justify-center bg-green-950 p-6">
                <CardContainer className="max-w-sm w-full bg-green-900 border-white/10 p-10 text-center space-y-6 rounded-[2.5rem] shadow-2xl">
                    <div className="h-20 w-20 bg-white/10 rounded-[2rem] flex items-center justify-center mx-auto text-yellow-400">
                        <Bot className="h-10 w-10" />
                    </div>
                    <div className="space-y-2">
                        <h2 className="text-3xl font-black italic uppercase tracking-tighter text-white leading-none">Join the Table</h2>
                        <p className="text-xs font-bold text-green-100/60 uppercase leading-relaxed">Sign in to participate in card duels.</p>
                    </div>
                    <Button className="w-full h-14 rounded-xl font-black uppercase italic tracking-widest shadow-xl bg-yellow-400 text-green-950" asChild>
                        <Link href="/login">Authenticate Session</Link>
                    </Button>
                </CardContainer>
            </div>
        );
    }
    
    if (!game) return null;

    const gs = game.gameState;
    const isMyTurn = gs?.currentTurn === myId;
    const myHand = gs?.playerHands?.[myId] || [];
    const topCard = gs?.discardPile?.[gs.discardPile.length - 1];

    if (game.status === 'waiting') {
        return (
            <div className="min-h-screen bg-green-900 text-white flex flex-col items-center justify-center p-8 space-y-8">
                <div className="text-center space-y-4">
                    <h1 className="text-5xl font-black italic uppercase tracking-tighter text-yellow-400 leading-none">Last Card Lobby</h1>
                    <div className="bg-black/20 p-6 rounded-[2.5rem] border-2 border-dashed border-white/10">
                        <p className="text-xs opacity-60 uppercase font-black tracking-widest mb-1">Room Coordinate</p>
                        <p className="text-5xl font-mono font-black text-white">{roomCode}</p>
                        <Button variant="ghost" size="sm" className="mt-4 gap-2 text-[10px] font-black uppercase tracking-widest" onClick={() => { navigator.clipboard.writeText(roomCode); setCopied(true); setTimeout(()=>setCopied(false),2000); }}>
                            {copied ? <Check className="h-3 w-3"/> : <Copy className="h-3 w-3"/>} {copied ? 'Copied' : 'Copy Code'}
                        </Button>
                    </div>
                </div>

                <div className="w-full max-w-sm space-y-3">
                    <p className="text-center font-black uppercase tracking-widest text-[10px] opacity-40">Ready Personnel</p>
                    <div className="grid gap-2">
                        {game.playersJoined?.map((p: string) => (
                            <div key={p} className="bg-white/5 p-4 rounded-2xl flex items-center justify-between border border-white/5 animate-in slide-in-from-bottom-2">
                                <span className="font-bold text-sm">{p === user.uid ? 'You (Synced)' : 'Challenger Established'}</span>
                                <ShieldCheck className="text-green-500 h-5 w-5" />
                            </div>
                        ))}
                        {isSolo && (
                            <>
                                <div className="bg-white/5 p-4 rounded-2xl flex items-center justify-between border border-white/5">
                                    <span className="font-bold text-sm">You (Synced)</span>
                                    <ShieldCheck className="text-green-500 h-5 w-5" />
                                </div>
                                <div className="bg-white/5 p-4 rounded-2xl flex items-center justify-between border border-white/5">
                                    <span className="font-bold text-sm">Estel Engine (Local)</span>
                                    <Bot className="text-primary h-5 w-5" />
                                </div>
                            </>
                        )}
                    </div>
                </div>

                {(game.hostId === user.uid || isSolo) && (
                    <Button size="lg" className="h-16 px-12 rounded-2xl text-xl bg-yellow-400 text-green-950 font-black uppercase italic tracking-widest shadow-2xl" onClick={handleStartGame} disabled={(game.playersJoined?.length || 0) < 2 && !isSolo}>
                        Begin Transmission
                    </Button>
                )}
                {!isSolo && <GameChat roomCode={roomCode} gameType="lastcard" />}
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0a2e1d] text-white flex flex-col p-4 pb-32 overflow-hidden relative select-none animate-in fade-in duration-700">
             <header className="flex items-center justify-between py-4 border-b border-white/5 z-20 sticky top-0 bg-[#0a2e1d]/90 backdrop-blur-md">
                <Button variant="ghost" onClick={() => router.back()} className="text-white hover:bg-white/5 rounded-full h-10 px-4"><ArrowLeft className="mr-2 h-4 w-4" /> Quit</Button>
                <div className="text-center">
                    <h2 className="text-2xl font-black italic tracking-tighter text-yellow-400 leading-none">LAST CARD</h2>
                    <p className="text-[9px] font-bold uppercase opacity-40 tracking-widest mt-1">Lobby Node: {roomCode}</p>
                </div>
                <div className="bg-black/40 px-4 py-2 rounded-2xl flex items-center gap-2 border border-white/10 shadow-inner">
                    <Zap className={cn("h-4 w-4", (gs?.penaltyStack || 0) > 0 ? "text-red-500 animate-pulse" : "text-blue-400")} />
                    <span className="font-mono font-black text-lg">+{gs?.penaltyStack || 0}</span>
                </div>
            </header>
            
            <main className="flex-1 flex flex-col items-center justify-center gap-12 relative">
                {/* Status Bar */}
                <div className="text-center space-y-2">
                    <h3 className={cn(
                        "text-xl font-black italic uppercase tracking-tighter transition-all",
                        isMyTurn ? "text-green-400 scale-110" : "text-white/40"
                    )}>
                        {isMyTurn ? "Your Strategy Phase" : "Opponent Move Sequence"}
                    </h3>
                    <div className="h-1.5 w-32 bg-white/10 rounded-full mx-auto overflow-hidden">
                        {isMyTurn && <div className="h-full bg-green-500 animate-progress" />}
                    </div>
                </div>

                {/* Discard Pile */}
                <div className="relative group">
                    <div className="absolute inset-0 bg-yellow-400/20 blur-3xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <div className={cn(
                        "w-32 h-48 rounded-[1.5rem] bg-white text-black flex flex-col items-center justify-center shadow-[0_20px_50px_rgba(0,0,0,0.5)] border-4 border-white/10 transform -rotate-3 transition-transform",
                        isMyTurn && "ring-4 ring-yellow-400 ring-offset-4 ring-offset-[#0a2e1d]"
                    )}>
                        <span className="text-4xl font-black">{topCard?.rank}</span>
                        <span className="text-2xl">{topCard ? SUIT_SYMBOLS[topCard.suit] : '?'}</span>
                        <div className="mt-2 bg-muted px-2 py-0.5 rounded text-[8px] font-black uppercase">
                            Suit: {gs?.currentSuit}
                        </div>
                    </div>
                </div>

                {/* Player Hand */}
                <div className="fixed bottom-32 left-0 right-0 flex justify-center px-4 overflow-x-auto pb-4 scrollbar-hide">
                    <div className="flex -space-x-10">
                        {myHand.map((card: CardType, i: number) => (
                            <button
                                key={card.id}
                                onClick={() => playCard(card)}
                                disabled={!isMyTurn}
                                className={cn(
                                    "w-24 h-36 rounded-2xl bg-white text-black flex flex-col items-center justify-between p-3 shadow-xl transition-all hover:-translate-y-12 hover:z-50 border-2 border-black/5",
                                    gs && !isPlayable(card, topCard!, gs.currentSuit, gs.penaltyStack) && "opacity-40 grayscale"
                                )}
                            >
                                <span className="self-start text-lg font-black">{card.rank}</span>
                                <span className="text-3xl">{SUIT_SYMBOLS[card.suit]}</span>
                                <span className="self-end text-lg font-black rotate-180">{card.rank}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </main>

            <footer className="fixed bottom-0 left-0 right-0 p-6 flex justify-between items-center bg-black/40 backdrop-blur-xl border-t border-white/5">
                <Button variant="outline" className="rounded-2xl h-14 px-8 border-white/10 text-white font-black uppercase italic tracking-tighter" onClick={drawCard} disabled={!isMyTurn}>
                    <Hand className="mr-2 h-5 w-5" /> Draw {(gs?.penaltyStack || 0) > 0 ? gs.penaltyStack : 'Card'}
                </Button>
                
                <div className="flex gap-4">
                    {!isSolo && <GameChat roomCode={roomCode} gameType="lastcard" />}
                    <Button variant="ghost" size="icon" className="h-14 w-14 rounded-2xl bg-white/5 text-white border border-white/5">
                        <Settings2 className="h-6 w-6" />
                    </Button>
                </div>
            </footer>

            {game.status === 'finished' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-6">
                    <CardContainer className="max-w-sm w-full bg-[#0a2e1d] border-4 border-yellow-400/20 p-12 text-center space-y-8 rounded-[3rem] shadow-2xl animate-in zoom-in-110">
                        <Trophy className="h-24 w-24 mx-auto text-yellow-400 animate-bounce" />
                        <h2 className="text-5xl font-black italic uppercase tracking-tighter">
                            {game.winnerId === myId ? "DOMINATION!" : "ELIMINATED"}
                        </h2>
                        <Button size="lg" className="w-full h-16 text-xl rounded-full bg-yellow-400 text-green-950 font-black" onClick={() => router.push('/gaming/last-card')}>
                            Exit Table
                        </Button>
                    </CardContainer>
                </div>
            )}

            <style jsx global>{`
                @keyframes progress {
                    from { width: 0%; }
                    to { width: 100%; }
                }
                .animate-progress {
                    animation: progress 5s linear infinite;
                }
                .scrollbar-hide::-webkit-scrollbar {
                    display: none;
                }
                .scrollbar-hide {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}</style>
        </div>
    );
}