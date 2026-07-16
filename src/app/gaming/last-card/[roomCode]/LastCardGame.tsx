'use client';

import React, { useEffect, useState, useMemo, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { ref, onValue, update, off, set, serverTimestamp as rtdbTimestamp } from 'firebase/database';
import { Button } from '@/components/ui/button';
import { Card as CardContainer, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, ArrowLeft, Trophy, Zap, Hand, Bot, ShieldCheck, Copy, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Card as CardType, Suit, isPlayable, SUIT_LABELS, createDeck, shuffle, SUIT_SYMBOLS } from '@/lib/last-card-logic';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { GameChat } from '@/components/game-chat';
import { GameLoading } from '@/components/game-loading';
import Link from 'next/link';
import { audioManager } from '@/lib/audio-manager';

/**
 * @fileOverview High-Performance Last Card Duel.
 * Hardened with RTDB Pulse and Neural Signal Guards to prevent state mismatch crashes.
 * ADJUSTED: Footer bottom-16 to accommodate global BottomNav.
 */
export default function LastCardGame({ params }: { params: { roomCode: string } }) {
    const { roomCode } = params;
    const searchParams = useSearchParams();
    const level = searchParams.get('level');
    const isSolo = roomCode === 'solo' || !!level;
    
    const { database, user, isUserLoading } = useFirebase() || {};
    const router = useRouter();
    const { toast } = useToast();

    const [game, setGame] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [copied, setCopied] = useState(false);
    
    const myId = isSolo ? 'you' : (user?.uid || '');

    useEffect(() => {
        if (!database || !roomCode || isUserLoading) return;
        
        const gameRef = ref(database, `games/lastcard/${roomCode}`);
        
        // Multiplayer Logic
        const unsubscribe = onValue(gameRef, (snapshot) => {
            if (snapshot.exists()) {
                setGame(snapshot.val());
            } else if (!isSolo) {
                router.push('/gaming/last-card');
            }
            setIsLoading(false);
        });

        // Solo Engine Initialization
        if (isSolo && !game) {
            const players = ['you', 'ai'];
            const deck = createDeck();
            const playerHands: Record<string, CardType[]> = {};
            players.forEach(pid => playerHands[pid] = deck.splice(0, 5));
            const starter = deck.splice(0, 1)[0];

            setGame({
                status: 'active',
                gameState: {
                    deck,
                    discardPile: [starter],
                    playerHands,
                    currentTurn: 'you',
                    direction: 1,
                    penaltyStack: 0,
                    currentSuit: starter.suit
                },
                playersJoined: players,
                hostId: 'you'
            });
        }

        return () => off(gameRef, 'value', unsubscribe);
    }, [database, roomCode, isSolo, user?.uid, isUserLoading]);

    const handleStartGame = async () => {
        if (!database || !game || !user?.uid) return;
        const deck = createDeck();
        const players = game.playersJoined || [user.uid];
        const playerHands: Record<string, CardType[]> = {};
        
        players.forEach((pid: string) => playerHands[pid] = deck.splice(0, 5));
        const starter = deck.splice(0, 1)[0];

        await update(ref(database, `games/lastcard/${roomCode}`), {
            status: 'active',
            gameState: {
                deck,
                discardPile: [starter],
                playerHands,
                currentTurn: players[0],
                direction: 1,
                penaltyStack: 0,
                currentSuit: starter.suit
            }
        });
        audioManager.playSFX('click');
    };

    const playCard = async (card: CardType) => {
        if (!game || !game.gameState || !user?.uid || !database) return;
        const { gameState } = game;
        
        if (gameState.currentTurn !== myId) return;

        const topCard = gameState.discardPile[gameState.discardPile.length - 1];
        if (!isPlayable(card, topCard, gameState.currentSuit, gameState.penaltyStack)) {
            toast({ variant: 'destructive', title: "Illegal Move" });
            return;
        }

        audioManager.playSFX('flip');
        const myHand = gameState.playerHands[myId].filter((c: CardType) => c.id !== card.id);
        const newDiscard = [...gameState.discardPile, card];
        
        let nextPenalty = gameState.penaltyStack;
        if (card.rank === '2') nextPenalty += 2;
        if (card.rank === 'Joker') nextPenalty += 5;

        const skipCount = card.rank === '7' ? 2 : 1;
        let nextDir = gameState.direction;
        if (card.rank === '8') nextDir *= -1;

        const players = isSolo ? ['you', 'ai'] : game.playersJoined;
        const myIdx = players.indexOf(myId);
        const nextIdx = (myIdx + (nextDir * skipCount) + players.length) % players.length;
        const nextTurn = players[nextIdx];

        const updates: any = {
            'gameState/playerHands': { ...gameState.playerHands, [myId]: myHand },
            'gameState/discardPile': newDiscard,
            'gameState/currentTurn': nextTurn,
            'gameState/direction': nextDir,
            'gameState/penaltyStack': nextPenalty,
            'gameState/currentSuit': card.suit
        };

        if (myHand.length === 0) {
            updates.status = 'finished';
            updates.winnerId = myId;
            audioManager.playSFX('victory');
        }

        if (isSolo) setGame((prev: any) => ({ ...prev, ...updates }));
        else await update(ref(database, `games/lastcard/${roomCode}`), updates);
    };

    const drawCard = async () => {
        if (!game || !game.gameState || !user?.uid || !database) return;
        const { gameState } = game;
        if (gameState.currentTurn !== myId) return;

        audioManager.playSFX('click');
        const count = gameState.penaltyStack > 0 ? gameState.penaltyStack : 1;
        const newDeck = [...gameState.deck];
        const drawn = newDeck.splice(0, count);
        const myHand = [...(gameState.playerHands[myId] || []), ...drawn];

        const players = isSolo ? ['you', 'ai'] : game.playersJoined;
        const myIdx = players.indexOf(myId);
        const nextIdx = (myIdx + gameState.direction + players.length) % players.length;

        const updates = {
            'gameState/deck': newDeck,
            'gameState/playerHands': { ...gameState.playerHands, [myId]: myHand },
            'gameState/currentTurn': players[nextIdx],
            'gameState/penaltyStack': 0
        };

        if (isSolo) setGame((prev: any) => ({ ...prev, ...updates }));
        else await update(ref(database, `games/lastcard/${roomCode}`), updates);
    };

    if (isUserLoading || isLoading || !game) {
        return <GameLoading title={isSolo ? "Synchronizing Card Engine" : "Syncing Multi-Seat Table"} />;
    }

    const gs = game.gameState;
    const isMyTurn = gs?.currentTurn === myId;
    const myHand = gs?.playerHands?.[myId] || [];
    const topCard = gs?.discardPile?.[gs.discardPile.length - 1];

    if (game.status === 'waiting') {
        return (
            <div className="min-h-screen bg-green-900 text-white flex flex-col items-center justify-center p-8 space-y-8">
                <div className="text-center space-y-4">
                    <h1 className="text-5xl font-black italic uppercase tracking-tighter text-yellow-400">Lobby Node</h1>
                    <div className="bg-black/20 p-6 rounded-[2.5rem] border-2 border-dashed border-white/10">
                        <p className="text-[10px] font-black uppercase mb-1">Room Code</p>
                        <p className="text-5xl font-mono font-black">{roomCode}</p>
                    </div>
                </div>
                {(game.hostId === user?.uid) && (
                    <Button size="lg" className="h-16 px-12 rounded-2xl bg-yellow-400 text-green-950 font-black uppercase italic shadow-2xl" onClick={handleStartGame} disabled={(game.playersJoined?.length || 0) < 2}>
                        Begin Transmission
                    </Button>
                )}
            </div>
        );
    }

    if (!gs || !gs.discardPile) return <GameLoading title="Aligning Deck Node" />;

    return (
        <div className="min-h-screen bg-[#0a2e1d] text-white flex flex-col p-4 pb-32 overflow-hidden relative select-none animate-in fade-in duration-700">
             <header className="flex items-center justify-between py-4 border-b border-white/5 z-20 sticky top-0 bg-[#0a2e1d]/90 backdrop-blur-md">
                <Button variant="ghost" onClick={() => router.back()} className="text-white hover:bg-white/5 rounded-full h-10 px-4"><ArrowLeft className="mr-2 h-4 w-4" /> Quit</Button>
                <div className="bg-black/40 px-4 py-2 rounded-2xl flex items-center gap-2 border border-white/10 shadow-inner">
                    <Zap className={cn("h-4 w-4", (gs?.penaltyStack || 0) > 0 ? "text-red-500 animate-pulse" : "text-blue-400")} />
                    <span className="font-mono font-black text-lg">+{gs?.penaltyStack || 0}</span>
                </div>
            </header>
            
            <main className="flex-1 flex flex-col items-center justify-center gap-12 relative">
                <div className="text-center space-y-2">
                    <h3 className={cn("text-xl font-black italic uppercase transition-all", isMyTurn ? "text-green-400 scale-110" : "text-white/40")}>
                        {isMyTurn ? "Your Strategy Phase" : "Opponent Move Sequence"}
                    </h3>
                </div>

                <div className="relative group">
                    <div className={cn(
                        "w-32 h-48 rounded-[1.5rem] bg-white text-black flex flex-col items-center justify-center shadow-2xl border-4 border-white/10 transition-transform",
                        isMyTurn && "ring-4 ring-yellow-400 ring-offset-4 ring-offset-[#0a2e1d]"
                    )}>
                        <span className="text-4xl font-black">{topCard?.rank}</span>
                        <span className="text-2xl">{topCard ? SUIT_SYMBOLS[topCard.suit] : '?'}</span>
                    </div>
                </div>

                <div className="fixed bottom-48 left-0 right-0 flex justify-center px-4 overflow-x-auto pb-4 scrollbar-hide">
                    <div className="flex -space-x-10">
                        {myHand.map((card: CardType) => (
                            <button
                                key={card.id}
                                onClick={() => playCard(card)}
                                disabled={!isMyTurn}
                                className={cn(
                                    "w-24 h-36 rounded-2xl bg-white text-black flex flex-col items-center justify-between p-3 shadow-xl transition-all hover:-translate-y-12 hover:z-50 border-2",
                                    !isPlayable(card, topCard!, gs.currentSuit, gs.penaltyStack) && "opacity-40 grayscale"
                                )}
                            >
                                <span className="self-start text-lg font-black">{card.rank}</span>
                                <span className="text-3xl">{SUIT_SYMBOLS[card.suit]}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </main>

            {/* ADJUSTED: bottom-16 to leave space for global BottomNav */}
            <footer className="fixed bottom-16 left-0 right-0 p-6 flex justify-between items-center bg-black/40 backdrop-blur-xl border-t border-white/5 z-40">
                <Button variant="outline" className="rounded-2xl h-14 px-8 border-white/10 text-white font-black uppercase italic" onClick={drawCard} disabled={!isMyTurn}>
                    <Hand className="mr-2 h-5 w-5" /> Draw Node
                </Button>
                {!isSolo && <GameChat roomCode={roomCode} gameType="lastcard" />}
            </footer>

            {game.status === 'finished' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-6">
                    <CardContainer className="max-w-sm w-full bg-[#0a2e1d] border-4 border-yellow-400/20 p-12 text-center space-y-8 rounded-[3rem] shadow-2xl animate-in zoom-in-110">
                        <Trophy className="h-24 w-24 mx-auto text-yellow-400 animate-bounce" />
                        <h2 className="text-5xl font-black italic uppercase tracking-tighter">
                            {game.winnerId === myId ? "DOMINATION!" : "ELIMINATED"}
                        </h2>
                        <Button size="lg" className="w-full h-16 text-xl rounded-full bg-yellow-400 text-green-950 font-black" onClick={() => router.push('/gaming/last-card')}>
                            Exit Arena
                        </Button>
                    </CardContainer>
                </div>
            )}
        </div>
    );
}