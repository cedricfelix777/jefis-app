
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Layers, User, Users, Play, ArrowLeft, Loader2, Info, Zap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { createDeck } from '@/lib/last-card-logic';

export default function LastCardLobby() {
    const [isCreating, setIsCreating] = useState(false);
    const { user, firestore } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();

    const generateCode = () => Math.floor(100000 + Math.random() * 900000).toString();

    const handleStartGame = async (mode: 'solo' | 'multi') => {
        setIsCreating(true);
        try {
            const code = generateCode();
            const deck = createDeck();
            
            // Flip for starter card (Rule: must be normal)
            let starterIdx = deck.findIndex(c => !['Joker', 'J', '2', '8', '7'].includes(c.rank));
            if (starterIdx === -1) starterIdx = 0; // Fallback
            const starterCard = deck.splice(starterIdx, 1)[0];

            const players = [{
                id: user?.uid || 'guest-' + Date.now(),
                name: user?.displayName || 'Player 1',
                avatar: user?.photoURL || 'https://picsum.photos/seed/p1/200',
                hand: deck.splice(0, 5),
                isBot: false
            }];

            if (mode === 'solo') {
                for (let i = 0; i < 2; i++) {
                    players.push({
                        id: `bot-${i + 1}`,
                        name: `Estel Bot ${i + 1}`,
                        avatar: `https://picsum.photos/seed/bot${i}/200`,
                        hand: deck.splice(0, 5),
                        isBot: true
                    });
                }
            }

            const gameData = {
                code,
                status: mode === 'solo' ? 'playing' : 'waiting',
                turnIndex: 0,
                direction: 1,
                currentSuit: starterCard.suit,
                discardPile: [starterCard],
                drawPile: deck,
                penaltyStack: 0,
                players,
                createdAt: Date.now(),
                mode
            };

            if (!isLocalGuest(user)) {
                await setDoc(doc(firestore, 'lastCardGames', code), {
                    ...gameData,
                    createdAt: serverTimestamp()
                });
                router.push(`/gaming/last-card/${code}`);
            } else {
                localStorage.setItem(`game_${code}`, JSON.stringify(gameData));
                router.push(`/gaming/last-card/${code}?local=true`);
            }
        } catch (e: any) {
            toast({ variant: 'destructive', title: 'Error', description: 'Failed to initialize deck.' });
            setIsCreating(false);
        }
    };

    const isLocalGuest = (u: any) => !u || u.isAnonymous;

    return (
        <div className="container max-w-2xl mx-auto py-12 px-4 pb-24">
            <Button variant="ghost" className="mb-8" onClick={() => router.push('/gaming')}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Gaming Zone
            </Button>

            <div className="text-center mb-12">
                <div className="bg-primary/10 p-6 rounded-3xl inline-block mb-4">
                    <Layers className="h-16 w-16 text-primary animate-pulse" />
                </div>
                <h1 className="text-5xl font-black italic uppercase tracking-tighter text-primary">Last Card</h1>
                <p className="text-muted-foreground font-medium">The high-stakes battle of matching and strategy.</p>
            </div>

            <div className="grid gap-6">
                <Card className="border-primary/20 bg-primary/5">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-sm uppercase tracking-widest text-primary">
                            <Info className="h-4 w-4" /> Quick Rules
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-2 gap-4 text-[11px] leading-relaxed font-bold uppercase opacity-70">
                        <div className="space-y-1">
                            <p className="text-red-500">2: PICK 2 (STACKABLE)</p>
                            <p className="text-blue-500">7: SKIP NEXT PLAYER</p>
                            <p className="text-green-500">8: REVERSE DIRECTION</p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-orange-500">J: FREE CARD / FORCE MOVE</p>
                            <p className="text-purple-600">JOKER: PICK 5 (NO COUNTER)</p>
                            <p className="text-foreground">MATCH: SUIT OR RANK</p>
                        </div>
                    </CardContent>
                </Card>

                <div className="grid md:grid-cols-2 gap-6 w-full">
                    <Card className="hover:shadow-xl transition-all cursor-pointer group border-2 border-transparent hover:border-primary/20" onClick={() => handleStartGame('solo')}>
                        <CardHeader>
                            <User className="h-10 w-10 text-primary mb-2 group-hover:scale-110 transition-transform" />
                            <CardTitle>Solo Practice</CardTitle>
                            <CardDescription>Play against Estel AI bots.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button className="w-full h-12 text-lg rounded-xl shadow-lg" disabled={isCreating}>
                                {isCreating ? <Loader2 className="animate-spin" /> : <Play className="mr-2 h-5 w-5 fill-current" />} Start Battle
                            </Button>
                        </CardContent>
                    </Card>

                    <Card className="hover:shadow-xl transition-all border-2 border-transparent hover:border-blue-500/20">
                        <CardHeader>
                            <Users className="h-10 w-10 text-blue-500 mb-2" />
                            <CardTitle>Multiplayer</CardTitle>
                            <CardDescription>Challenge real players (WIP).</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button variant="outline" className="w-full h-12 rounded-xl" disabled>
                                Coming Soon
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
