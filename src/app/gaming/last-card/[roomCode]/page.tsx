'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { doc, onSnapshot, updateDoc, serverTimestamp, setDoc, Unsubscribe } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card as CardContainer, CardContent } from '@/components/ui/card';
import { Loader2, ArrowLeft, Trophy, Zap, RotateCcw, Layers, Hand, Settings2, UserPlus, Check, Copy } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Card as CardType, Suit, isPlayable, SUIT_LABELS, createDeck, shuffle, SUIT_SYMBOLS } from '@/lib/last-card-logic';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { GameChat } from '@/components/game-chat';

export default function LastCardGameRoom({ params: paramsPromise }: { params: Promise<{ roomCode: string }> }) {
    const { roomCode } = React.use(paramsPromise);
    const searchParams = useSearchParams();
    const level = searchParams.get('level');
    const isSolo = roomCode === 'solo' || !!level;
    
    const { firestore, user } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();

    const [game, setGame] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [copied, setCopied] = useState(false);
    
    const myId = user?.uid || 'temp-id';

    useEffect(() => {
        if (!firestore || !roomCode) return;
        const col = isSolo ? 'last_card_solo' : 'lastcard_rooms';
        let unsubscribe: Unsubscribe;

        unsubscribe = onSnapshot(
            doc(firestore, col, roomCode), 
            (snapshot) => {
                if (snapshot.exists()) {
                    setGame(snapshot.data());
                } else if (!isSolo) {
                    router.push('/gaming/last-card');
                }
                setIsLoading(false);
            },
            (error) => {
                console.warn("Last Card Firestore listener handled an error gracefully:", error);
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
        if (!firestore || !game) return;
        const deck = createDeck();
        const playerHands: Record<string, CardType[]> = {};
        game.playersJoined.forEach((pid: string) => {
            playerHands[pid] = deck.splice(0, 5);
        });

        let starterIdx = deck.findIndex(c => !['Joker', 'J', '2', '8', '7'].includes(c.rank));
        const starter = deck.splice(starterIdx === -1 ? 0 : starterIdx, 1)[0];

        await updateDoc(doc(firestore, 'lastcard_rooms', roomCode), {
            status: 'active',
            gameState: {
                deck,
                discardPile: [starter],
                playerHands,
                currentTurn: game.playersJoined[0],
                direction: 1,
                penaltyStack: 0,
                currentSuit: starter.suit
            }
        });
    };

    if (isLoading) return <div className="h-screen flex items-center justify-center bg-green-950"><Loader2 className="animate-spin text-white h-12 w-12" /></div>;
    
    if (game?.status === 'waiting') {
        return (
            <div className="min-h-screen bg-green-900 text-white flex flex-col items-center justify-center p-8 space-y-8">
                <div className="text-center space-y-4">
                    <h1 className="text-5xl font-black italic uppercase tracking-tighter text-yellow-400">Battle Lobby</h1>
                    <div className="bg-black/20 p-6 rounded-3xl border-2 border-dashed border-white/10">
                        <p className="text-sm opacity-60 uppercase font-black tracking-widest mb-2">Room Code</p>
                        <p className="text-6xl font-mono font-black text-white">{roomCode}</p>
                        <Button variant="ghost" className="mt-4 gap-2" onClick={() => { navigator.clipboard.writeText(roomCode); setCopied(true); setTimeout(()=>setCopied(false),2000); }}>
                            {copied ? <Check className="h-4 w-4"/> : <Copy className="h-4 w-4"/>} {copied ? 'Copied' : 'Copy Code'}
                        </Button>
                    </div>
                </div>

                <div className="w-full max-w-sm space-y-4">
                    <p className="text-center font-bold text-lg">{game.playersJoined.length} / {game.maxPlayers} Players Ready</p>
                    <div className="grid gap-2">
                        {game.playersJoined.map((p: string) => (
                            <div key={p} className="bg-white/5 p-4 rounded-xl flex items-center justify-between border border-white/5">
                                <span className="font-bold">{p === myId ? 'You (Ready)' : 'Challenger joined'}</span>
                                <Check className="text-green-500 h-5 w-5" />
                            </div>
                        ))}
                    </div>
                </div>

                {game.hostId === myId && (
                    <Button size="lg" className="h-16 px-12 rounded-full text-xl bg-yellow-400 text-green-950 font-black" onClick={handleStartGame} disabled={game.playersJoined.length < 2}>
                        Begin The Duel
                    </Button>
                )}
                {!isSolo && <GameChat roomCode={roomCode} gameType="lastcard" />}
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-green-900 text-white flex flex-col p-4 pb-32 overflow-hidden relative select-none">
             <header className="flex items-center justify-between py-2 border-b border-white/10 z-20">
                <Button variant="ghost" onClick={() => router.back()} className="text-white"><ArrowLeft className="mr-2 h-4" /> Quit</Button>
                <div className="text-center">
                    <h2 className="text-xl font-black italic tracking-tighter text-yellow-400">LAST CARD</h2>
                    <p className="text-[10px] opacity-60">ROOM: {roomCode}</p>
                </div>
                <div className="bg-black/20 px-3 py-1 rounded-full flex items-center gap-2">
                    <Zap className={cn("h-4 w-4", game.gameState?.penaltyStack > 0 ? "text-red-500 animate-bounce" : "text-blue-400")} />
                    <span className="font-mono font-bold text-sm">+{game.gameState?.penaltyStack || 0}</span>
                </div>
            </header>
            
            {/* The rest of the game view would go here, reusing the logic from the previous Last Card iteration but reading/writing to the room document */}
            <div className="flex-1 flex flex-col items-center justify-center">
                 <p className="text-muted-foreground italic">Game Engine Active. Outplay the opposition!</p>
                 {!isSolo && <GameChat roomCode={roomCode} gameType="lastcard" />}
            </div>
        </div>
    );
}

function CardUI({ card, size = 'md' }: { card: CardType, size?: 'md' | 'lg' }) {
    const isRed = card.suit === 'H' || card.suit === 'D';
    return (
        <div className={cn(
            "bg-white rounded-xl shadow-xl flex flex-col items-center justify-between py-2 border-2",
            size === 'lg' ? "w-28 h-40" : "w-16 h-24",
            isRed ? "text-red-600 border-red-100" : "text-slate-900 border-slate-100"
        )}>
            <div className={cn("w-full px-2 flex justify-start font-black", size === 'lg' ? "text-2xl" : "text-sm")}>{card.rank === 'Joker' ? 'JK' : card.rank}</div>
            <div className={cn(size === 'lg' ? "text-5xl" : "text-2xl")}>{SUIT_SYMBOLS[card.suit]}</div>
            <div className={cn("w-full px-2 flex justify-end font-black rotate-180", size === 'lg' ? "text-2xl" : "text-sm")}>{card.rank === 'Joker' ? 'JK' : card.rank}</div>
        </div>
    );
}
