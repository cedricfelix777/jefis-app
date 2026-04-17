
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { ref, set, get } from 'firebase/database';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Brain, Plus, Users, Loader2, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function MemoryMultiplayerLobby() {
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
        const gameRef = ref(database, `games/memory/${code}`);

        try {
            await set(gameRef, {
                code,
                createdAt: Date.now(),
                status: 'waiting',
                players: {
                    [user.uid]: {
                        id: user.uid,
                        name: user.displayName || 'Player 1',
                        round: 1,
                        status: 'alive'
                    }
                }
            });
            router.push(`/gaming/memory/multiplayer/${code}`);
        } catch (error) {
            toast({ variant: 'destructive', title: 'Failed to create room' });
        } finally {
            setIsCreating(false);
        }
    };

    const handleJoinRoom = async () => {
        if (!user || !database || !joinCode) return;

        setIsJoining(true);
        const gameRef = ref(database, `games/memory/${joinCode}`);

        try {
            const snapshot = await get(gameRef);
            if (!snapshot.exists()) {
                toast({ variant: 'destructive', title: 'Room not found' });
                return;
            }

            const gameData = snapshot.val();
            if (Object.keys(gameData.players || {}).length >= 2) {
                toast({ variant: 'destructive', title: 'Room is full' });
                return;
            }

            await set(ref(database, `games/memory/${joinCode}/players/${user.uid}`), {
                id: user.uid,
                name: user.displayName || 'Player 2',
                round: 1,
                status: 'alive'
            });

            router.push(`/gaming/memory/multiplayer/${joinCode}`);
        } catch (error) {
            toast({ variant: 'destructive', title: 'Failed to join room' });
        } finally {
            setIsJoining(false);
        }
    };

    return (
        <div className="container max-w-2xl mx-auto py-12 px-4 pb-24">
            <Button variant="ghost" className="mb-8" onClick={() => router.push('/gaming/memory')}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to Solo
            </Button>

            <div className="text-center mb-12">
                <div className="bg-pink-500/10 p-4 rounded-full inline-block mb-4">
                    <Brain className="h-12 w-12 text-pink-500" />
                </div>
                <h1 className="text-4xl font-headline font-bold text-primary mb-2">Memory Duel</h1>
                <p className="text-muted-foreground">Race against a friend. First one to fail loses!</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 w-full">
                <Card className="hover:shadow-md transition-shadow border-pink-500/20">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Plus className="h-5 w-5 text-pink-500" />
                            Create Duel
                        </CardTitle>
                        <CardDescription>Host a private room</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button className="w-full h-12 bg-pink-500 hover:bg-pink-600" onClick={handleCreateRoom} disabled={isCreating}>
                            {isCreating ? <Loader2 className="animate-spin mr-2" /> : null}
                            Generate Room
                        </Button>
                    </CardContent>
                </Card>

                <Card className="hover:shadow-md transition-shadow">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="h-5 w-5 text-pink-500" />
                            Join Duel
                        </CardTitle>
                        <CardDescription>Enter code to connect</CardDescription>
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
                                className="text-center font-mono text-xl h-12 tracking-widest"
                            />
                        </div>
                        <Button variant="outline" className="w-full h-12" onClick={handleJoinRoom} disabled={isJoining || joinCode.length < 6}>
                            {isJoining ? <Loader2 className="animate-spin mr-2" /> : null}
                            Connect to Room
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
