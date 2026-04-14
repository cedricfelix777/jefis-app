
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { ref, set, get, query, limitToFirst, orderByChild, equalTo } from 'firebase/database';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Hash, Plus, Users, User, Loader2, ArrowLeft, Trophy, Star, Globe, Zap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { products } from '@/lib/data';

const levels = [
    { id: '1', name: 'Kariakoo', difficulty: 'Easy', color: 'bg-green-500', points: 10 },
    { id: '2', name: 'Upanga', difficulty: 'Medium', color: 'bg-yellow-500', points: 25 },
    { id: '3', name: 'Posta', difficulty: 'Expert', color: 'bg-red-500', points: 50 },
    { id: '4', name: 'Mbezi', difficulty: 'Master', color: 'bg-purple-500', points: 100 },
    { id: '5', name: 'Masaki', difficulty: 'Legend', color: 'bg-blue-600', points: 250 },
];

export default function TicTacToeLobbyPage() {
    const [joinCode, setJoinCode] = useState('');
    const [isCreating, setIsCreating] = useState(false);
    const [isJoining, setIsJoining] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const { database, user, firestore } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();
    
    const [totalXP, setTotalXP] = useLocalStorage<number>('tictactoe-xp', 0);

    const generateCode = () => Math.floor(100000 + Math.random() * 900000).toString();

    const handleCreateRoom = async (isPublic: boolean = false) => {
        if (!user || !database) {
            toast({ variant: 'destructive', title: 'Please login to play' });
            return;
        }

        setIsCreating(true);
        const code = generateCode();
        const gameRef = ref(database, `games/tictactoe/${code}`);

        try {
            await set(gameRef, {
                code,
                createdAt: Date.now(),
                status: 'waiting',
                turn: user.uid,
                isPublic,
                board: Array(9).fill(null),
                players: {
                    [user.uid]: {
                        id: user.uid,
                        name: user.displayName || 'Player 1',
                        symbol: 'X'
                    }
                }
            });

            // If it's a public room (Matchmaking), notify others to join
            if (isPublic) {
                const othersToNotify = products
                    .map(p => p.seller.id)
                    .filter(id => id !== user.uid)
                    .filter((v, i, a) => a.indexOf(v) === i) // Unique IDs
                    .slice(0, 3); // Notify up to 3 people for the prototype

                othersToNotify.forEach(receiverId => {
                    fetch('/api/send-notification', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            receiverId,
                            title: "Game Invitation! 🎮",
                            body: `${user.displayName || 'Someone'} is looking for a match in X and O. Join room ${code}!`,
                            data: {
                                type: 'game_invite',
                                game: 'tictactoe',
                                roomCode: code
                            }
                        }),
                    }).catch(err => console.error("Game invite notification failed:", err));
                });
            }

            router.push(`/gaming/tictactoe/${code}`);
        } catch (error) {
            toast({ variant: 'destructive', title: 'Failed to create room' });
        } finally {
            setIsCreating(false);
        }
    };

    const handleFindMatch = async () => {
        if (!user || !database) return;
        setIsSearching(true);

        try {
            const gamesRef = ref(database, 'games/tictactoe');
            const snapshot = await get(gamesRef);
            
            if (snapshot.exists()) {
                const games = snapshot.val();
                // Find a room that is public, waiting, and not created by me
                const availableRoomCode = Object.keys(games).find(code => {
                    const game = games[code];
                    return game.isPublic && game.status === 'waiting' && !Object.keys(game.players).includes(user.uid);
                });

                if (availableRoomCode) {
                    await joinRoomWithCode(availableRoomCode);
                    return;
                }
            }

            // No rooms found, create one and notify
            toast({ title: "Searching...", description: "Inviting others to join a new match with you." });
            await handleCreateRoom(true);
        } catch (error) {
            console.error(error);
            toast({ variant: 'destructive', title: 'Matchmaking failed' });
        } finally {
            setIsSearching(false);
        }
    }

    const joinRoomWithCode = async (code: string) => {
        if (!user || !database) return;
        setIsJoining(true);
        const playerRef = ref(database, `games/tictactoe/${code}/players/${user.uid}`);
        
        try {
            await set(playerRef, {
                id: user.uid,
                name: user.displayName || 'Player 2',
                symbol: 'O'
            });
            router.push(`/gaming/tictactoe/${code}`);
        } catch (e) {
            toast({ variant: 'destructive', title: 'Failed to join' });
        } finally {
            setIsJoining(false);
        }
    }

    const handleJoinRoom = async () => {
        if (!user || !database || !joinCode) return;

        setIsJoining(true);
        const gameRef = ref(database, `games/tictactoe/${joinCode}`);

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

            await joinRoomWithCode(joinCode);
        } catch (error) {
            toast({ variant: 'destructive', title: 'Failed to join room' });
        } finally {
            setIsJoining(false);
        }
    };

    const startSoloGame = (levelId: string) => {
        router.push(`/gaming/tictactoe/solo?level=${levelId}`);
    };

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">
            <div className="flex items-center justify-between mb-8">
                <Button variant="ghost" onClick={() => router.push('/gaming')}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back to Games
                </Button>
                
                <Card className="bg-primary/5 border-primary/20 flex items-center px-4 py-2 gap-3">
                    <div className="bg-yellow-500 p-1.5 rounded-full">
                        <Star className="h-4 w-4 text-white fill-current" />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold uppercase text-muted-foreground leading-none">Total XP</p>
                        <p className="text-xl font-black text-primary leading-tight">{totalXP.toLocaleString()}</p>
                    </div>
                </Card>
            </div>

            <div className="text-center mb-12">
                <div className="bg-blue-500/10 p-4 rounded-full inline-block mb-4">
                    <Hash className="h-12 w-12 text-blue-500" />
                </div>
                <h1 className="text-4xl font-headline font-bold text-primary mb-2">X and O</h1>
                <p className="text-muted-foreground">Master the city levels and earn XP</p>
            </div>

            <Tabs defaultValue="solo" className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-8">
                    <TabsTrigger value="solo" className="gap-2"><User className="h-4 w-4"/> Solo Mode</TabsTrigger>
                    <TabsTrigger value="multiplayer" className="gap-2"><Users className="h-4 w-4"/> 2-Player Mode</TabsTrigger>
                </TabsList>

                <TabsContent value="solo">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {levels.map((lvl) => (
                            <Card key={lvl.id} className="hover:shadow-lg transition-all hover:-translate-y-1 overflow-hidden border-2 hover:border-blue-500/50 flex flex-col">
                                <div className={cn("h-2 w-full", lvl.color)} />
                                <CardHeader className="pb-2">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <CardTitle>{lvl.name}</CardTitle>
                                            <CardDescription>Level {lvl.id} • {lvl.difficulty}</CardDescription>
                                        </div>
                                        <Badge variant="outline" className="font-bold text-primary">
                                            +{lvl.points} XP
                                        </Badge>
                                    </div>
                                </CardHeader>
                                <CardContent className="mt-auto">
                                    <Button className="w-full" onClick={() => startSoloGame(lvl.id)}>Battle AI</Button>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </TabsContent>

                <TabsContent value="multiplayer" className="space-y-6">
                    <Card className="bg-gradient-to-r from-blue-600 to-indigo-600 border-none text-white overflow-hidden relative">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <Globe className="h-32 w-32" />
                        </div>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Zap className="h-6 w-6 text-yellow-400 fill-yellow-400" />
                                Quick Match
                            </CardTitle>
                            <CardDescription className="text-blue-100">
                                Instantly find and play with other players online.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button 
                                className="w-full bg-white text-blue-600 hover:bg-blue-50 font-bold h-12 text-lg shadow-lg"
                                onClick={handleFindMatch}
                                disabled={isSearching}
                            >
                                {isSearching ? (
                                    <>
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                        Searching for Players...
                                    </>
                                ) : (
                                    "Find Online Match"
                                )}
                            </Button>
                        </CardContent>
                    </Card>

                    <div className="grid md:grid-cols-2 gap-6 w-full">
                        <Card className="hover:shadow-md transition-shadow border-blue-500/20">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-sm uppercase tracking-wider">
                                    <Plus className="h-4 w-4 text-blue-500" />
                                    Create Private Room
                                </CardTitle>
                                <CardDescription>Invite a friend using a unique code</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Button className="w-full bg-blue-500 hover:bg-blue-600" onClick={() => handleCreateRoom(false)} disabled={isCreating}>
                                    {isCreating ? <Loader2 className="animate-spin mr-2" /> : null}
                                    Generate Code
                                </Button>
                            </CardContent>
                        </Card>

                        <Card className="hover:shadow-md transition-shadow">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-sm uppercase tracking-wider">
                                    <Users className="h-4 w-4 text-blue-500" />
                                    Join Using Code
                                </CardTitle>
                                <CardDescription>Enter a 6-digit friend's code</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="code" className="sr-only">Room Code</Label>
                                    <Input 
                                        id="code" 
                                        placeholder="e.g. 123456" 
                                        value={joinCode} 
                                        onChange={(e) => setJoinCode(e.target.value)}
                                        maxLength={6}
                                        className="text-center font-mono text-xl tracking-widest h-12"
                                    />
                                </div>
                                <Button variant="outline" className="w-full h-12 border-blue-500/20 text-blue-600" onClick={handleJoinRoom} disabled={isJoining || joinCode.length < 6}>
                                    {isJoining ? <Loader2 className="animate-spin mr-2" /> : null}
                                    Join Game
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}

function Badge({ children, variant, className }: { children: React.ReactNode, variant?: any, className?: string }) {
    return (
        <div className={cn(
            "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
            variant === 'outline' ? 'text-foreground' : 'bg-primary text-primary-foreground',
            className
        )}>
            {children}
        </div>
    );
}
