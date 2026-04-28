
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { ref, set, get } from 'firebase/database';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Hash, Plus, Users, User, Loader2, ArrowLeft, Trophy, Star, Globe, Zap, Info, X, Circle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { products } from '@/lib/data';
import Image from 'next/image';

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
    const { database, user } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();
    
    const [totalXP] = useLocalStorage<number>('tictactoe-xp', 0);

    const generateCode = () => Math.floor(100000 + Math.random() * 900000).toString();

    const handleCreateRoom = async (isPublic: boolean = false) => {
        if (!user || !database) {
            toast({ variant: 'destructive', title: 'Please login to play' });
            router.push('/login');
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

            if (isPublic) {
                const othersToNotify = products
                    .map(p => p.seller.id)
                    .filter(id => id !== user.uid)
                    .filter((v, i, a) => a.indexOf(v) === i)
                    .slice(0, 3);

                othersToNotify.forEach(receiverId => {
                    fetch('/api/send-notification', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            receiverId,
                            title: "Game Invitation! 🎮",
                            body: `${user.displayName || 'Someone'} is looking for a match in X and O. Join room ${code}!`,
                            data: { type: 'game_invite', roomCode: code }
                        }),
                    }).catch(err => console.error(err));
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
                const availableRoomCode = Object.keys(games).find(code => {
                    const game = games[code];
                    return game.isPublic && game.status === 'waiting' && !Object.keys(game.players).includes(user.uid);
                });

                if (availableRoomCode) {
                    await joinRoomWithCode(availableRoomCode);
                    return;
                }
            }

            toast({ title: "Searching...", description: "Inviting others to join you." });
            await handleCreateRoom(true);
        } catch (error) {
            toast({ variant: 'destructive', title: 'Matchmaking failed' });
        } finally {
            setIsSearching(false);
        }
    }

    const joinRoomWithCode = async (code: string) => {
        if (!user || !database) return;
        setIsJoining(true);
        try {
            await set(ref(database, `games/tictactoe/${code}/players/${user.uid}`), {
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

    const startSoloGame = (levelId: string) => {
        router.push(`/gaming/tictactoe/solo?level=${levelId}`);
    };

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">
            <div className="flex items-center justify-between mb-8">
                <Button variant="ghost" onClick={() => router.push('/gaming')}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Exit
                </Button>
                
                <div className="bg-primary/5 border border-primary/20 flex items-center px-4 py-2 gap-3 rounded-xl">
                    <Star className="h-4 w-4 text-yellow-500 fill-current" />
                    <div>
                        <p className="text-[10px] font-bold uppercase text-muted-foreground">Total XP</p>
                        <p className="text-lg font-black text-primary leading-none">{totalXP.toLocaleString()}</p>
                    </div>
                </div>
            </div>

            <div className="text-center mb-12">
                <div className="bg-blue-500/10 p-4 rounded-full inline-block mb-4">
                    <Hash className="h-12 w-12 text-blue-500" />
                </div>
                <h1 className="text-4xl font-headline font-bold text-primary mb-2 uppercase tracking-tighter italic">X and O</h1>
                <p className="text-muted-foreground">Conquer the city levels and earn XP</p>
            </div>

            <Card className="mb-12 border-blue-500/20 overflow-hidden">
                <div className="grid md:grid-cols-2">
                    <div className="relative h-full min-h-[200px] bg-slate-900">
                        <Image 
                            src="https://picsum.photos/seed/tictactoe-logic/600/300" 
                            alt="Grid Logic" 
                            fill 
                            className="object-cover opacity-50" 
                            data-ai-hint="grid pattern"
                        />
                    </div>
                    <div className="p-8 space-y-4">
                        <h2 className="text-2xl font-bold flex items-center gap-2 uppercase tracking-tighter text-blue-600">
                            <Info className="h-6 w-6" />
                            How to Play
                        </h2>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                            <li className="flex gap-2">
                                <X className="h-4 w-4 text-blue-500 shrink-0" />
                                <span>Place three of your marks in a horizontal, vertical, or diagonal row to win.</span>
                            </li>
                            <li className="flex gap-2">
                                <Circle className="h-4 w-4 text-blue-500 shrink-0" />
                                <span>Earn <span className="font-bold text-foreground">XP points</span> for every AI level you conquer in Solo Mode.</span>
                            </li>
                            <li className="flex gap-2">
                                <Globe className="h-4 w-4 text-blue-500 shrink-0" />
                                <span>Challenge anyone online with <span className="font-bold text-foreground">Quick Match</span> or host a private room.</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </Card>

            <Tabs defaultValue="solo" className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-8 h-12 p-1 bg-muted/50 rounded-full">
                    <TabsTrigger value="solo" className="gap-2 rounded-full"><User className="h-4 w-4"/> Solo Mode</TabsTrigger>
                    <TabsTrigger value="multiplayer" className="gap-2 rounded-full"><Users className="h-4 w-4"/> 2-Player Mode</TabsTrigger>
                </TabsList>

                <TabsContent value="solo">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {levels.map((lvl) => (
                            <Card key={lvl.id} className="hover:shadow-lg transition-all hover:-translate-y-1 overflow-hidden border-2 hover:border-blue-500/50 flex flex-col">
                                <div className={cn("h-2 w-full", lvl.color)} />
                                <CardHeader className="pb-2">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <CardTitle className="font-black italic uppercase tracking-tighter">{lvl.name}</CardTitle>
                                            <CardDescription>Level {lvl.id} • {lvl.difficulty}</CardDescription>
                                        </div>
                                        <Badge variant="outline" className="font-black text-primary">+{lvl.points} XP</Badge>
                                    </div>
                                </CardHeader>
                                <CardContent className="mt-auto">
                                    <Button className="w-full rounded-xl font-bold" onClick={() => startSoloGame(lvl.id)}>Battle AI</Button>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </TabsContent>

                <TabsContent value="multiplayer" className="space-y-6">
                    <Card className="bg-gradient-to-r from-blue-600 to-indigo-600 border-none text-white overflow-hidden relative rounded-[2rem] p-4">
                        <div className="absolute top-0 right-0 p-4 opacity-10"><Globe className="h-32 w-32" /></div>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-2xl font-black italic uppercase tracking-tighter"><Zap className="h-6 w-6 text-yellow-400 fill-yellow-400" />Quick Match</CardTitle>
                            <CardDescription className="text-blue-100">Find and play with other players online instantly.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button 
                                className="w-full bg-white text-blue-600 hover:bg-blue-50 font-black italic uppercase tracking-widest h-14 rounded-2xl shadow-lg"
                                onClick={handleFindMatch}
                                disabled={isSearching}
                            >
                                {isSearching ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Enter Online Arena"}
                            </Button>
                        </CardContent>
                    </Card>

                    <div className="grid md:grid-cols-2 gap-6 w-full">
                        <Card className="hover:shadow-md transition-shadow border-blue-500/20 rounded-[2rem]">
                            <CardHeader>
                                <CardTitle className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground">Private Match</CardTitle>
                                <CardDescription>Invite a friend using a unique code</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Button className="w-full bg-blue-500 hover:bg-blue-600 h-12 rounded-xl" onClick={() => handleCreateRoom(false)} disabled={isCreating}>
                                    {isCreating ? <Loader2 className="animate-spin mr-2" /> : "Generate Private Code"}
                                </Button>
                            </CardContent>
                        </Card>

                        <Card className="hover:shadow-md transition-shadow border-blue-500/20 rounded-[2rem]">
                            <CardHeader>
                                <CardTitle className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground">Join Battle</CardTitle>
                                <CardDescription>Enter a friend's room code</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <Input 
                                    placeholder="e.g. 123456" 
                                    value={joinCode} 
                                    onChange={(e) => setJoinCode(e.target.value)}
                                    maxLength={6}
                                    className="text-center font-mono text-xl tracking-widest h-12 bg-muted/30 border-none rounded-xl"
                                />
                                <Button variant="outline" className="w-full h-12 rounded-xl border-blue-200" onClick={() => joinRoomWithCode(joinCode)} disabled={isJoining || joinCode.length < 6}>
                                    {isJoining ? <Loader2 className="animate-spin mr-2" /> : "Join Game"}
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
