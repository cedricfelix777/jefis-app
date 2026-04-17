
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Layers, User, Users, Play, ArrowLeft, Loader2, Settings2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { createDeck, shuffle } from '@/lib/last-card-logic';

export default function LastCardLobby() {
    const [joinCode, setJoinCode] = useState('');
    const [isCreating, setIsCreating] = useState(false);
    const [startCards, setStartCards] = useState(5);
    const { firestore, user } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();

    const generateCode = () => Math.floor(100000 + Math.random() * 900000).toString();

    const handleStartGame = async (mode: 'solo' | 'multi') => {
        if (!user || !firestore) {
            toast({ variant: 'destructive', title: 'Login required' });
            return;
        }

        setIsCreating(true);
        const code = generateCode();
        const deck = createDeck();
        
        // Deal cards
        const hand = deck.splice(0, startCards);
        const firstDiscard = deck.pop()!;
        
        const players = [{
            id: user.uid,
            name: user.displayName || 'Player 1',
            avatar: user.photoURL,
            hand: hand,
            isBot: false
        }];

        if (mode === 'solo') {
            // Add a bot
            players.push({
                id: 'bot-1',
                name: 'Estel Bot',
                avatar: '/bot-avatar.png',
                hand: deck.splice(0, startCards),
                isBot: true
            });
        }

        const gameData = {
            code,
            status: mode === 'solo' ? 'playing' : 'waiting',
            turnIndex: 0,
            direction: 1,
            currentSuit: firstDiscard.suit,
            discardPile: [firstDiscard],
            drawPile: deck,
            penaltyStack: 0,
            players,
            createdAt: serverTimestamp(),
            lastCardClaimed: {},
            hostId: user.uid,
            mode
        };

        try {
            await setDoc(doc(firestore, 'lastCardGames', code), gameData);
            router.push(`/gaming/last-card/${code}`);
        } catch (e) {
            toast({ variant: 'destructive', title: 'Failed to create game' });
        } finally {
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
                <Card className="border-primary/20 bg-primary/5">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Settings2 className="h-5 w-5" /> Game Setup
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-3">
                            <Label>Starting Cards: {startCards}</Label>
                            <div className="flex gap-2">
                                {[4, 5, 6, 7].map(n => (
                                    <Button 
                                        key={n} 
                                        variant={startCards === n ? 'default' : 'outline'}
                                        className="flex-1"
                                        onClick={() => setStartCards(n)}
                                    >
                                        {n}
                                    </Button>
                                ))}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div className="grid md:grid-cols-2 gap-6">
                    <Card className="hover:shadow-lg transition-all cursor-pointer group" onClick={() => handleStartGame('solo')}>
                        <CardHeader>
                            <User className="h-10 w-10 text-primary mb-2 group-hover:scale-110 transition-transform" />
                            <CardTitle>Solo Practice</CardTitle>
                            <CardDescription>Challenge Estel Bot to a quick match.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button className="w-full" disabled={isCreating}>
                                {isCreating ? <Loader2 className="animate-spin" /> : <Play className="mr-2 h-4 w-4" />} Start Solo
                            </Button>
                        </CardContent>
                    </Card>

                    <Card className="hover:shadow-lg transition-all cursor-pointer group" onClick={() => handleStartGame('multi')}>
                        <CardHeader>
                            <Users className="h-10 w-10 text-blue-500 mb-2 group-hover:scale-110 transition-transform" />
                            <CardTitle>Multiplayer Battle</CardTitle>
                            <CardDescription>Play with friends in real-time.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button variant="outline" className="w-full" disabled={isCreating}>
                                Create Room
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
