
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { ref, set, get } from 'firebase/database';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Trophy, Plus, Users, Loader2, ArrowLeft, Gamepad2, User, Star, Palette, Check, Info, MousePointer2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { initializeBoard } from '@/lib/checkers-logic';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import Image from 'next/image';

const PIECE_COLORS = [
    { id: 'red', class: 'bg-red-600', label: 'Crimson' },
    { id: 'blue', class: 'bg-blue-600', label: 'Cobalt' },
    { id: 'emerald', class: 'bg-emerald-600', label: 'Emerald' },
    { id: 'purple', class: 'bg-purple-600', label: 'Royal' },
    { id: 'amber', class: 'bg-amber-400', label: 'Gold' },
    { id: 'pink', class: 'bg-pink-500', label: 'Rose' },
];

export default function CheckersLobby() {
    const [joinCode, setJoinCode] = useState('');
    const [isCreating, setIsCreating] = useState(false);
    const [isJoining, setIsJoining] = useState(false);
    const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
    const [selectedColor, setSelectedColor] = useState('red');
    
    const { database, user } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();

    const generateCode = () => Math.floor(100000 + Math.random() * 900000).toString();

    const handleCreateRoom = async () => {
        if (!user || !database) {
            toast({ variant: 'destructive', title: 'Please login to host matches' });
            router.push('/login');
            return;
        }

        setIsCreating(true);
        const code = generateCode();
        const gameRef = ref(database, `games/checkers/${code}`);

        try {
            await set(gameRef, {
                code,
                createdAt: Date.now(),
                status: 'waiting',
                turn: 1,
                board: initializeBoard(),
                playerColors: {
                    p1: selectedColor,
                    p2: selectedColor === 'red' ? 'amber' : 'red' // Default distinct
                },
                players: {
                    [user.uid]: {
                        id: user.uid,
                        name: user.displayName || 'Player 1',
                        playerNum: 1
                    }
                }
            });
            router.push(`/gaming/checkers/${code}`);
        } catch (error) {
            toast({ variant: 'destructive', title: 'Failed to create room' });
        } finally {
            setIsCreating(false);
        }
    };

    const handleJoinRoom = async () => {
        if (!user || !database || !joinCode) return;

        setIsJoining(true);
        const gameRef = ref(database, `games/checkers/${joinCode}`);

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

            await set(ref(database, `games/checkers/${joinCode}/players/${user.uid}`), {
                id: user.uid,
                name: user.displayName || 'Player 2',
                playerNum: 2
            });

            router.push(`/gaming/checkers/${joinCode}`);
        } catch (error) {
            toast({ variant: 'destructive', title: 'Failed to join room' });
        } finally {
            setIsJoining(false);
        }
    };

    const startSoloGame = () => {
        router.push(`/gaming/checkers/solo?difficulty=${difficulty}&color=${selectedColor}`);
    }

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">
            <Button variant="ghost" className="mb-8" onClick={() => router.push('/gaming')}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Exit
            </Button>

            <div className="text-center mb-12">
                <div className="bg-primary/10 p-4 rounded-full inline-block mb-4">
                    <Gamepad2 className="h-12 w-12 text-primary" />
                </div>
                <h1 className="text-4xl font-headline font-bold text-primary mb-2 uppercase tracking-tight italic">Classic Checkers</h1>
                <p className="text-muted-foreground">Strategic diagonal combat. Captures are mandatory!</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
                {/* Instructions Section */}
                <Card className="border-primary/20 overflow-hidden">
                    <div className="relative h-48 w-full bg-slate-900">
                        <Image 
                            src="https://picsum.photos/seed/checkers-rules/600/300" 
                            alt="Checkers Board" 
                            fill 
                            className="object-cover opacity-60" 
                            data-ai-hint="checkers board"
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                            <Info className="h-12 w-12 text-white/80" />
                        </div>
                    </div>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Info className="h-5 w-5 text-primary" />
                            How to Play
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <ul className="space-y-2 text-sm text-muted-foreground">
                            <li className="flex gap-2">
                                <span className="font-bold text-primary">1.</span>
                                <span>Move pieces diagonally forward to dark squares only.</span>
                            </li>
                            <li className="flex gap-2 text-red-500 font-bold">
                                <span className="font-bold">2.</span>
                                <span>Captures are mandatory! If you can jump an opponent, you must.</span>
                            </li>
                            <li className="flex gap-2">
                                <span className="font-bold text-primary">3.</span>
                                <span>Reach the back row to become a King. Kings can move and jump backwards.</span>
                            </li>
                            <li className="flex gap-2">
                                <span className="font-bold text-primary">4.</span>
                                <span>Win by capturing all opponent pieces or blocking all their moves.</span>
                            </li>
                        </ul>
                    </CardContent>
                </Card>

                {/* Customization Section */}
                <Card className="bg-muted/30 border-dashed border-2">
                    <CardHeader className="text-center pb-2">
                        <CardTitle className="text-sm flex items-center justify-center gap-2">
                            <Palette className="h-4 w-4" /> Personalize Your Pieces
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col justify-center h-full gap-8">
                        <div className="flex justify-center gap-3">
                            {PIECE_COLORS.map(color => (
                                <button
                                    key={color.id}
                                    onClick={() => setSelectedColor(color.id)}
                                    className={cn(
                                        "h-12 w-12 rounded-full border-4 transition-all relative flex items-center justify-center",
                                        color.class,
                                        selectedColor === color.id ? "border-primary scale-110 shadow-lg ring-2 ring-primary/20" : "border-white/10 opacity-60 hover:opacity-100"
                                    )}
                                >
                                    {selectedColor === color.id && <Check className="h-5 w-5 text-white" />}
                                </button>
                            ))}
                        </div>
                        <p className="text-xs text-center uppercase font-black tracking-widest text-primary">
                            Playing as: {PIECE_COLORS.find(c => c.id === selectedColor)?.label}
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full">
                {/* SOLO MODE */}
                <Card className="hover:shadow-lg transition-all border-primary/20 bg-primary/5">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <User className="h-5 w-5 text-primary" />
                            Solo Practice
                        </CardTitle>
                        <CardDescription>Play against Estel AI (No login required)</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label>Difficulty Level</Label>
                            <Select value={difficulty} onValueChange={(v: any) => setDifficulty(v)}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="easy">Easy (Learning)</SelectItem>
                                    <SelectItem value="medium">Medium (Competitive)</SelectItem>
                                    <SelectItem value="hard">Hard (Master)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <Button className="w-full h-12 font-black italic tracking-tighter uppercase" onClick={startSoloGame}>
                            Start Practice
                        </Button>
                    </CardContent>
                </Card>

                {/* HOST MODE */}
                <Card className="hover:shadow-md transition-shadow">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Plus className="h-5 w-5 text-primary" />
                            Host Online
                        </CardTitle>
                        <CardDescription>Challenge a friend in real-time</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button variant="outline" className="w-full h-12 font-bold" onClick={handleCreateRoom} disabled={isCreating}>
                            {isCreating ? <Loader2 className="animate-spin mr-2" /> : null}
                            Create Private Room
                        </Button>
                    </CardContent>
                </Card>

                {/* JOIN MODE */}
                <Card className="hover:shadow-md transition-shadow">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="h-5 w-5 text-primary" />
                            Join Match
                        </CardTitle>
                        <CardDescription>Enter a 6-digit room code</CardDescription>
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
