'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Layers, User, Users, Play, ArrowLeft, Loader2, Settings2, Info, Zap, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { createDeck } from '@/lib/last-card-logic';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

/**
 * @fileOverview Lobby for Last Card game.
 * Hardened with robust null-checks and error handling to prevent 500 errors.
 */

export default function LastCardLobby() {
    const [joinCode, setJoinCode] = useState('');
    const [isCreating, setIsCreating] = useState(false);
    const [startCards, setStartCards] = useState(5);
    const [botCount, setBotCount] = useState(1);
    
    // Safety check for Firebase context
    const firebase = useFirebase();
    const firestore = firebase?.firestore;
    const user = firebase?.user;
    
    const router = useRouter();
    const { toast } = useToast();

    const generateCode = () => Math.floor(100000 + Math.random() * 900000).toString();

    const handleStartGame = async (mode: 'solo' | 'multi') => {
        if (mode === 'multi' && !user) {
            toast({ variant: 'destructive', title: 'Login required', description: 'Multiplayer requires an account.' });
            return;
        }

        setIsCreating(true);
        try {
            const code = generateCode();
            const deck = createDeck();
            
            if (!deck || deck.length === 0) {
                throw new Error("Failed to generate game deck.");
            }

            const myName = user?.displayName || 'Player 1';
            const myAvatar = user?.photoURL || 'https://picsum.photos/seed/guest/200';
            const myId = user?.uid || 'guest-' + Date.now();

            const players = [{
                id: myId,
                name: myName,
                avatar: myAvatar,
                hand: deck.splice(0, startCards),
                isBot: false
            }];

            if (mode === 'solo') {
                for (let i = 0; i < botCount; i++) {
                    players.push({
                        id: `bot-${i + 1}`,
                        name: `Estel Bot ${i + 1}`,
                        avatar: `https://picsum.photos/seed/bot${i}/200`,
                        hand: deck.splice(0, startCards),
                        isBot: true
                    });
                }
            }

            const gameData = {
                code,
                status: mode === 'solo' ? 'playing' : 'waiting',
                turnIndex: 0,
                direction: 1,
                currentSuit: deck[deck.length - 1]?.suit || 'H',
                discardPile: [deck.pop()!],
                drawPile: deck,
                penaltyStack: 0,
                players,
                createdAt: Date.now(),
                lastCardClaimed: {},
                hostId: myId,
                mode
            };

            if (user && firestore) {
                await setDoc(doc(firestore, 'lastCardGames', code), {
                    ...gameData,
                    createdAt: serverTimestamp()
                });
                router.push(`/gaming/last-card/${code}`);
            } else {
                // Local Session Simulation for Guests
                localStorage.setItem(`game_${code}`, JSON.stringify(gameData));
                router.push(`/gaming/last-card/${code}?local=true`);
            }
        } catch (e: any) {
            console.error("Game Creation Error:", e);
            toast({ variant: 'destructive', title: 'Failed to create game', description: e.message || "An unexpected error occurred." });
            setIsCreating(false);
        }
    };

    return (
        <div className="container max-w-2xl mx-auto py-12 px-4 pb-24">
            <Button variant="ghost" className="mb-8" onClick={() => router.push('/gaming')}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to Zone
            </Button>

            <div className="text-center mb-12">
                <div className="bg-primary/10 p-6 rounded-3xl inline-block mb-4">
                    <Layers className="h-16 w-16 text-primary animate-pulse" />
                </div>
                <h1 className="text-4xl font-headline font-bold text-primary mb-2">Last Card</h1>
                <p className="text-muted-foreground">The ultimate battle of suits and ranks.</p>
            </div>

            <div className="grid gap-8">
                {/* Instructions Section */}
                <Card className="border-emerald-500/20 overflow-hidden">
                    <div className="relative h-40 w-full bg-emerald-900">
                        <Image 
                            src="https://picsum.photos/seed/cards-rules/600/300" 
                            alt="Playing Cards" 
                            fill 
                            className="object-cover opacity-60" 
                            data-ai-hint="playing cards"
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                             <Layers className="h-12 w-12 text-white/80" />
                        </div>
                    </div>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Info className="h-5 w-5 text-emerald-500" />
                            Rules of the Game
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid sm:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <p className="text-xs font-black uppercase text-emerald-600">The Goal</p>
                                <p className="text-sm text-muted-foreground">Be the first to get rid of all your cards. Match the top card by Rank or Suit.</p>
                            </div>
                            <div className="space-y-2">
                                <p className="text-xs font-black uppercase text-red-600 flex items-center gap-1">
                                    <Zap className="h-3 w-3" /> Action Cards
                                </p>
                                <ul className="text-[11px] text-muted-foreground leading-tight space-y-1">
                                    <li><span className="font-bold">2:</span> Next player draws 2 cards (Stacks!)</li>
                                    <li><span className="font-bold">7:</span> Skip the next player's turn.</li>
                                    <li><span className="font-bold">8:</span> Reverse play direction.</li>
                                    <li><span className="font-bold">J / Joker:</span> Change the active suit.</li>
                                </ul>
                            </div>
                        </div>
                        <Alert className="bg-emerald-50 border-emerald-100">
                            <AlertTriangle className="h-4 w-4 text-emerald-600" />
                            <AlertTitle className="text-xs font-bold uppercase text-emerald-800">Critical Rule</AlertTitle>
                            <AlertDescription className="text-[11px] text-emerald-700">
                                You cannot finish on an Action Card! If you play a 2, 7, 8, J, or Joker as your last card, you must draw a card and keep playing.
                            </AlertDescription>
                        </Alert>
                    </CardContent>
                </Card>

                <Card className="border-primary/20 bg-primary/5">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-primary">
                            <Settings2 className="h-5 w-5" /> Quick Settings
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-3">
                                <Label className="text-xs uppercase font-black tracking-widest opacity-60">Starting Cards: {startCards}</Label>
                                <div className="flex gap-2">
                                    {[4, 5, 7].map(n => (
                                        <Button 
                                            key={n} 
                                            variant={startCards === n ? 'default' : 'outline'}
                                            className="flex-1 font-bold"
                                            onClick={() => setStartCards(n)}
                                        >
                                            {n}
                                        </Button>
                                    ))}
                                </div>
                            </div>
                            <div className="space-y-3">
                                <Label className="text-xs uppercase font-black tracking-widest opacity-60">AI Opponents: {botCount}</Label>
                                <div className="flex gap-2">
                                    {[1, 2, 3, 5].map(n => (
                                        <Button 
                                            key={n} 
                                            variant={botCount === n ? 'default' : 'outline'}
                                            className="flex-1 font-bold"
                                            onClick={() => setBotCount(n)}
                                        >
                                            {n}
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div className="grid md:grid-cols-2 gap-6 w-full">
                    <Card className="hover:shadow-lg transition-all cursor-pointer group border-2 border-primary/10" onClick={() => handleStartGame('solo')}>
                        <CardHeader>
                            <User className="h-10 w-10 text-primary mb-2 group-hover:scale-110 transition-transform" />
                            <CardTitle>Solo Practice</CardTitle>
                            <CardDescription>Play anywhere, anytime. No login required.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button className="w-full h-12 text-lg rounded-xl shadow-md" disabled={isCreating}>
                                {isCreating ? <Loader2 className="animate-spin" /> : <Play className="mr-2 h-5 w-5 fill-current" />} Start Practice
                            </Button>
                        </CardContent>
                    </Card>

                    <Card className={cn("hover:shadow-lg transition-all cursor-pointer group", !user && "opacity-60 cursor-not-allowed")} onClick={() => user && handleStartGame('multi')}>
                        <CardHeader>
                            <Users className="h-10 w-10 text-blue-500 mb-2 group-hover:scale-110 transition-transform" />
                            <CardTitle>Multiplayer Battle</CardTitle>
                            <CardDescription>Compete with friends online. Login required.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {!user ? (
                                <Button variant="secondary" className="w-full" asChild><a href="/login">Login to Play</a></Button>
                            ) : (
                                <Button variant="outline" className="w-full h-12 text-lg rounded-xl border-blue-500/30 text-blue-600" disabled={isCreating}>
                                    Create Room
                                </Button>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
