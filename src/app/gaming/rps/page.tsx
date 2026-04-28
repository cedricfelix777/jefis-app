
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { ref, set, get } from 'firebase/database';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Scissors, Plus, Users, Loader2, ArrowLeft, Info, Hand, Square } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';

export default function RPSLobbyPage() {
    const [joinCode, setJoinCode] = useState('');
    const [isCreating, setIsCreating] = useState(false);
    const [isJoining, setIsJoining] = useState(false);
    const { database, user } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();

    const generateCode = () => Math.floor(100000 + Math.random() * 900000).toString();

    const handleCreateRoom = async () => {
        if (!user || !database) {
            toast({ variant: 'destructive', title: 'Please login to play' });
            return;
        }

        setIsCreating(true);
        const code = generateCode();
        const gameRef = ref(database, `games/rps/${code}`);

        try {
            await set(gameRef, {
                code,
                createdAt: Date.now(),
                status: 'waiting',
                players: {
                    [user.uid]: {
                        id: user.uid,
                        name: user.displayName || 'Player 1',
                        choice: null,
                        ready: false
                    }
                }
            });
            router.push(`/gaming/rps/${code}`);
        } catch (error) {
            toast({ variant: 'destructive', title: 'Failed to create room' });
        } finally {
            setIsCreating(false);
        }
    };

    const handleJoinRoom = async () => {
        if (!user || !database || !joinCode) return;

        setIsJoining(true);
        const gameRef = ref(database, `games/rps/${joinCode}`);

        try {
            const snapshot = await get(gameRef);
            if (!snapshot.exists()) {
                toast({ variant: 'destructive', title: 'Room not found' });
                return;
            }

            const gameData = snapshot.val();
            const players = gameData.players || {};
            const playerIds = Object.keys(players);

            if (playerIds.length >= 2 && !playerIds.includes(user.uid)) {
                toast({ variant: 'destructive', title: 'Room is full' });
                return;
            }

            await set(ref(database, `games/rps/${joinCode}/players/${user.uid}`), {
                id: user.uid,
                name: user.displayName || 'Player 2',
                choice: null,
                ready: false
            });

            router.push(`/gaming/rps/${joinCode}`);
        } catch (error) {
            toast({ variant: 'destructive', title: 'Failed to join room' });
        } finally {
            setIsJoining(false);
        }
    };

    return (
        <div className="container max-w-2xl mx-auto py-12 px-4 pb-24">
            <Button variant="ghost" className="mb-8" onClick={() => router.push('/gaming')}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to Games
            </Button>

            <div className="text-center mb-12">
                <div className="bg-primary/10 p-4 rounded-full inline-block mb-4">
                    <Scissors className="h-12 w-12 text-primary" />
                </div>
                <h1 className="text-4xl font-headline font-bold text-primary mb-2 uppercase tracking-tighter italic">Rock Paper Scissors</h1>
                <p className="text-muted-foreground">The classic battle of wits. Choose your hand!</p>
            </div>

            {/* Instruction Card */}
            <Card className="mb-8 border-amber-500/20 overflow-hidden">
                <div className="relative h-40 w-full bg-amber-900">
                    <Image 
                        src="https://picsum.photos/seed/rps-hands/600/300" 
                        alt="Hand gestures" 
                        fill 
                        className="object-cover opacity-40" 
                        data-ai-hint="hand gestures"
                    />
                </div>
                <CardHeader>
                    <CardTitle className="text-sm font-bold flex items-center gap-2 uppercase tracking-widest text-amber-600">
                        <Info className="h-4 w-4" />
                        Quick Guide
                    </CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-3 gap-2 text-center text-[10px] font-black uppercase text-muted-foreground">
                    <div className="space-y-1"><Square className="h-6 w-6 mx-auto text-amber-500" /><span>Rock beats Scissors</span></div>
                    <div className="space-y-1"><Hand className="h-6 w-6 mx-auto text-amber-500" /><span>Paper beats Rock</span></div>
                    <div className="space-y-1"><Scissors className="h-6 w-6 mx-auto text-amber-500" /><span>Scissors beats Paper</span></div>
                </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-6 w-full">
                <Card className="hover:shadow-md transition-shadow border-primary/20">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Plus className="h-5 w-5 text-primary" />
                            Create Room
                        </CardTitle>
                        <CardDescription>Start a new game and invite a friend</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button className="w-full" onClick={handleCreateRoom} disabled={isCreating}>
                            {isCreating ? <Loader2 className="animate-spin mr-2" /> : "Generate Code"}
                        </Button>
                    </CardContent>
                </Card>

                <Card className="hover:shadow-md transition-shadow">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="h-5 w-5 text-primary" />
                            Join Room
                        </CardTitle>
                        <CardDescription>Enter a 6-digit code to join a game</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="code">Room Code</Label>
                            <Input 
                                id="code" 
                                placeholder="e.g. 123456" 
                                value={joinCode} 
                                onChange={(e) => setJoinCode(e.target.value)}
                                maxLength={6}
                            />
                        </div>
                        <Button variant="outline" className="w-full" onClick={handleJoinRoom} disabled={isJoining || joinCode.length < 6}>
                            {isJoining ? <Loader2 className="animate-spin mr-2" /> : "Join Game"}
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
