'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { ref, set, get } from 'firebase/database';
import { collection } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Hash, Plus, Users, User, Loader2, ArrowLeft, Trophy, Star, Globe, Zap, Info, X, Circle, Lock, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { useLocalStorage } from '@/hooks/use-local-storage';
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

    const handleCreateRoom = async (isPublic: boolean = false) => {
        if (!user || !database) return router.push('/login');
        setIsCreating(true);
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        try {
            await set(ref(database, `games/tictactoe/${code}`), {
                code, createdAt: Date.now(), status: 'waiting', turn: user.uid, isPublic, board: Array(9).fill(null),
                players: { [user.uid]: { id: user.uid, name: user.displayName || 'P1', symbol: 'X' } }
            });
            router.push(`/gaming/tictactoe/${code}`);
        } catch (e) { toast({ variant: 'destructive', title: 'Error creating room' }); } finally { setIsCreating(false); }
    };

    return (
        <div className="min-h-screen flex flex-col p-4 pb-24 relative overflow-hidden bg-cover bg-fixed" style={{ 
            backgroundImage: 'linear-gradient(135deg, rgba(234, 179, 8, 0.95), rgba(249, 115, 22, 0.95)), url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Ctext x=\'10\' y=\'25\' font-family=\'Arial\' font-size=\'15\' fill=\'white\' fill-opacity=\'0.05\'%3EX%3C/text%3E%3Ccircle cx=\'45\' cy=\'40\' r=\'8\' stroke=\'white\' stroke-width=\'2\' stroke-opacity=\'0.05\' fill=\'none\'/%3E%3C/svg%3E")'
        }}>
            <div className="container max-w-4xl mx-auto py-12 z-10">
                <div className="flex items-center justify-between mb-8">
                    <Button variant="ghost" onClick={() => router.push('/gaming')} className="text-white hover:bg-white/10 rounded-full h-10 px-4">
                        <ArrowLeft className="mr-2 h-4 w-4" /> Hub
                    </Button>
                    <div className="bg-white/10 backdrop-blur-md border border-white/20 flex items-center px-4 py-2 gap-3 rounded-xl text-white">
                        <Star className="h-4 w-4 text-yellow-300 fill-current" />
                        <div>
                            <p className="text-[10px] font-black uppercase opacity-60">Total XP</p>
                            <p className="text-lg font-black leading-none">{totalXP.toLocaleString()}</p>
                        </div>
                    </div>
                </div>

                <div className="text-center mb-12">
                    <div className="bg-white/10 p-4 rounded-full inline-block mb-4 border border-white/20">
                        <Hash className="h-12 w-12 text-white" />
                    </div>
                    <h1 className="text-4xl font-headline font-bold text-white mb-2 uppercase tracking-tighter italic drop-shadow-lg">X and O</h1>
                    <p className="text-white/80 font-bold uppercase tracking-widest text-xs">Tactical City Conquest</p>
                </div>

                <Tabs defaultValue="solo" className="w-full">
                    <TabsList className="grid w-full grid-cols-2 mb-8 h-14 p-1 bg-white/10 backdrop-blur-md rounded-full border border-white/20">
                        <TabsTrigger value="solo" className="gap-2 rounded-full text-white data-[state=active]:bg-white data-[state=active]:text-orange-600 font-black uppercase tracking-widest text-xs">
                            <User className="h-4 w-4"/> Solo Mode
                        </TabsTrigger>
                        <TabsTrigger value="multiplayer" className="gap-2 rounded-full text-white data-[state=active]:bg-white data-[state=active]:text-orange-600 font-black uppercase tracking-widest text-xs">
                            <Users className="h-4 w-4"/> Duo Duel
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="solo" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-in slide-in-from-bottom-4">
                        {levels.map((lvl) => (
                            <Card key={lvl.id} className="hover:shadow-2xl transition-all hover:-translate-y-2 overflow-hidden border-none bg-white/95 flex flex-col rounded-[2.5rem]">
                                <div className={cn("h-3 w-full", lvl.color)} />
                                <CardHeader className="p-8 pb-2">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <CardTitle className="font-black italic uppercase tracking-tighter text-2xl">{lvl.name}</CardTitle>
                                            <CardDescription className="font-bold text-xs uppercase tracking-widest opacity-60">Level {lvl.id} • {lvl.difficulty}</CardDescription>
                                        </div>
                                        <div className="bg-orange-100 text-orange-600 px-3 py-1 rounded-full font-black text-[10px]">+{lvl.points} XP</div>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-8 pt-4 mt-auto">
                                    <Button className={cn("w-full h-12 rounded-2xl font-black uppercase tracking-widest", lvl.color)} onClick={() => router.push(`/gaming/tictactoe/solo?level=${lvl.id}`)}>
                                        Conquer AI
                                    </Button>
                                </CardContent>
                            </Card>
                        ))}
                    </TabsContent>

                    <TabsContent value="multiplayer" className="space-y-6 animate-in slide-in-from-bottom-4">
                         <Card className="bg-gradient-to-r from-blue-600 to-indigo-600 border-none text-white overflow-hidden relative rounded-[3rem] p-4 shadow-2xl">
                            <div className="absolute top-0 right-0 p-4 opacity-10 rotate-12"><Globe className="h-32 w-32" /></div>
                            <CardHeader className="p-8">
                                <CardTitle className="flex items-center gap-2 text-3xl font-black italic uppercase tracking-tighter"><Zap className="h-8 w-8 text-yellow-400 fill-yellow-400" />Global Match</CardTitle>
                                <CardDescription className="text-blue-100 font-medium">Find and play with challengers online instantly.</CardDescription>
                            </CardHeader>
                            <CardContent className="p-8 pt-0">
                                <Button className="w-full bg-white text-blue-600 hover:bg-blue-50 font-black italic uppercase tracking-widest h-16 rounded-2xl shadow-xl transition-all active:scale-95" onClick={() => handleCreateRoom(true)} disabled={isSearching}>
                                    {isSearching ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Enter Global Arena"}
                                </Button>
                            </CardContent>
                        </Card>
                        {/* Custom UI for Private Duel */}
                        <div className="grid md:grid-cols-2 gap-8">
                            <Card className="bg-white/10 backdrop-blur-md border-white/20 rounded-[3rem] p-8 text-white text-left">
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/60 mb-1">Host Game</p>
                                <h3 className="text-2xl font-black italic uppercase tracking-tighter mb-4 text-white">Create Private</h3>
                                <Button className="w-full h-14 rounded-2xl bg-white text-orange-600 font-black uppercase italic tracking-widest" onClick={() => handleCreateRoom(false)} disabled={isCreating}>Generate Duel Code</Button>
                            </Card>
                            <Card className="bg-white/10 backdrop-blur-md border-white/20 rounded-[3rem] p-8 text-white text-left">
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/60 mb-1">Join Game</p>
                                <h3 className="text-2xl font-black italic uppercase tracking-tighter mb-4 text-white">Join Challenger</h3>
                                <div className="flex flex-col gap-3">
                                    <Input placeholder="Enter 6-Digit Code" value={joinCode} onChange={e => setJoinCode(e.target.value)} maxLength={6} className="text-center font-black tracking-widest text-xl h-14 bg-black/20 border-none rounded-2xl" />
                                    <Button variant="outline" className="h-14 rounded-2xl border-white/20 text-white font-black uppercase italic tracking-widest" onClick={() => router.push(`/gaming/tictactoe/${joinCode}`)} disabled={joinCode.length < 6}>Connect to Duel</Button>
                                </div>
                            </Card>
                        </div>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}
