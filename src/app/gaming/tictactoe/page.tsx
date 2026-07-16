'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { ref, set } from 'firebase/database';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
    Hash, 
    Users, 
    Globe, 
    Zap, 
    ArrowLeft, 
    Loader2, 
    Settings2,
    Music,
    Volume2,
    Vibrate,
    Clock,
    UserCircle,
    HelpCircle,
    CheckCircle2
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { audioManager, type GameSettings } from '@/lib/audio-manager';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription, DialogClose } from '@/components/ui/dialog';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const DEFAULT_SETTINGS: GameSettings = {
  volume: 80,
  hapticEnabled: true,
  hapticIntensity: 'Normal',
  soundEnabled: true,
  musicEnabled: true,
  musicStyle: 'Calm',
  difficulty: 'Casual',
  showBackgrounds: true,
  animationSpeed: 'Normal'
};

export default function TicTacToeLobbyPage() {
    const [joinCode, setJoinCode] = useState('');
    const [isCreating, setIsCreating] = useState(false);
    const { database, user } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();
    const [settings, setSettings] = useLocalStorage<GameSettings>('gameSettings', DEFAULT_SETTINGS);

    // Unique X and O Settings
    const [tacticalTimer, setTacticalTimer] = useLocalStorage<boolean>('tictactoe_timer', false);
    const [preferredSymbol, setPreferredSymbol] = useLocalStorage<string>('tictactoe_symbol', 'X');

    const handleCreateRoom = async (isPublic: boolean = false) => {
        if (!user || !database) return router.push('/login');
        setIsCreating(true);
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        try {
            await set(ref(database, `games/tictactoe/${code}`), {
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
                        symbol: preferredSymbol 
                    } 
                }
            });
            router.push(`/gaming/tictactoe/${code}`);
        } catch (e) { 
            toast({ variant: 'destructive', title: 'Error creating room' }); 
        } finally { 
            setIsCreating(false); 
        }
    };

    const updateSetting = (key: keyof GameSettings, value: any) => {
        const newSettings = { ...settings, [key]: value };
        setSettings(newSettings);
        setTimeout(() => audioManager.refreshSettings(), 100);
    };

    return (
        <div className="min-h-screen flex flex-col p-4 pb-24 relative overflow-hidden bg-cover bg-fixed" style={{ 
            backgroundImage: 'linear-gradient(135deg, rgba(234, 179, 8, 0.95), rgba(249, 115, 22, 0.95)), url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Ctext x=\'10\' y=\'25\' font-family=\'Arial\' font-size=\'15\' fill=\'white\' fill-opacity=\'0.05\'%3EX%3C/text%3E%3Ccircle cx=\'45\' cy=\'40\' r=\'8\' stroke=\'white\' stroke-width=\'2\' stroke-opacity=\'0.05\' fill=\'none\'/%3E%3C/svg%3E")'
        }}>
            <div className="container max-w-4xl mx-auto py-12 z-10">
                <div className="flex items-center justify-between mb-8">
                    <Button variant="ghost" onClick={() => router.push('/gaming')} className="text-white hover:bg-white/10 rounded-full h-10 px-4">
                        <ArrowLeft className="mr-2 h-4 w-4" /> Gaming Hub
                    </Button>
                    <div className="flex gap-2">
                        <InstructionsModal />
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="rounded-full bg-white/10 h-10 w-10 text-white">
                                    <Settings2 className="h-5 w-5" />
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="rounded-[2.5rem] w-[94vw] max-w-2xl bg-card p-0 overflow-hidden border-none shadow-2xl">
                                <DialogHeader className="bg-orange-600 p-8 text-white">
                                    <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter text-white">X and O Console</DialogTitle>
                                    <DialogDescription className="text-orange-100 font-medium italic">Adjust duel audio and tactical nodes.</DialogDescription>
                                </DialogHeader>
                                <div className="p-8 space-y-8">
                                    {/* Game Specific Section */}
                                    <div className="space-y-4">
                                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-orange-600">Duel Mechanics</h4>
                                        <div className="flex items-center justify-between">
                                            <Label className="flex items-center gap-2 font-bold uppercase text-xs"><Clock className="h-4 w-4 text-orange-600"/> Tactical Timer (10s)</Label>
                                            <Switch checked={tacticalTimer} onCheckedChange={setTacticalTimer} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs font-bold uppercase opacity-60">Preferred Identity</Label>
                                            <Select value={preferredSymbol} onValueChange={setPreferredSymbol}>
                                                <SelectTrigger className="rounded-xl border-none bg-muted/40 shadow-inner">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent className="rounded-xl">
                                                    <SelectItem value="X">Symbol X (First)</SelectItem>
                                                    <SelectItem value="O">Symbol O (Second)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    <div className="h-px bg-muted border-dashed border-t" />

                                    {/* Global Section */}
                                    <div className="space-y-4">
                                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-orange-600">Global Pulse</h4>
                                        <div className="flex items-center justify-between">
                                            <Label className="flex items-center gap-2 font-bold uppercase text-xs"><Music className="h-4 w-4 text-orange-600"/> Duel BGM</Label>
                                            <Switch checked={settings.musicEnabled} onCheckedChange={(v) => updateSetting('musicEnabled', v)} />
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <Label className="flex items-center gap-2 font-bold uppercase text-xs"><Volume2 className="h-4 w-4 text-orange-600"/> UI SFX</Label>
                                            <Switch checked={settings.soundEnabled} onCheckedChange={(v) => updateSetting('soundEnabled', v)} />
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <Label className="flex items-center gap-2 font-bold uppercase text-xs"><Vibrate className="h-4 w-4 text-orange-600"/> Haptic Pulse</Label>
                                            <Switch checked={settings.hapticEnabled} onCheckedChange={(v) => updateSetting('hapticEnabled', v)} />
                                        </div>
                                    </div>
                                </div>
                                <DialogFooter className="p-4 border-t bg-muted/20 text-center">
                                    <DialogClose asChild><Button variant="ghost" className="w-full font-black uppercase text-xs">Close Console</Button></DialogClose>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>

                <div className="text-center mb-12">
                    <div className="bg-white/10 p-4 rounded-full inline-block mb-4 border border-white/20">
                        <Hash className="h-12 w-12 text-white" />
                    </div>
                    <h1 className="text-4xl font-headline font-bold text-white mb-2 uppercase tracking-tighter italic drop-shadow-lg">X and O</h1>
                    <p className="text-white/80 font-bold uppercase tracking-widest text-xs">Multiplayer Arena</p>
                </div>

                <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
                    <Card className="bg-gradient-to-r from-blue-600 to-indigo-600 border-none text-white overflow-hidden relative rounded-[3rem] p-4 shadow-2xl">
                        <div className="absolute top-0 right-0 p-4 opacity-10 rotate-12"><Globe className="h-32 w-32" /></div>
                        <CardHeader className="p-8">
                            <CardTitle className="flex items-center gap-2 text-3xl font-black italic uppercase tracking-tighter">
                                <Zap className="h-8 w-8 text-yellow-400 fill-yellow-400" />
                                Global Match
                            </CardTitle>
                            <CardDescription className="text-blue-100 font-medium italic">Find and play with challengers online instantly. 🌿</CardDescription>
                        </CardHeader>
                        <CardContent className="p-8 pt-0">
                            <Button className="w-full bg-white text-blue-600 hover:bg-blue-50 font-black italic uppercase tracking-widest h-16 rounded-2xl shadow-xl transition-all active:scale-95" onClick={() => handleCreateRoom(true)} disabled={isCreating}>
                                {isCreating ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Enter Global Arena"}
                            </Button>
                        </CardContent>
                    </Card>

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
                                <Input 
                                    placeholder="Enter 6-Digit Code" 
                                    value={joinCode} 
                                    onChange={e => setJoinCode(e.target.value)} 
                                    maxLength={6} 
                                    className="text-center font-black tracking-widest text-xl h-14 bg-black/20 border-none rounded-2xl placeholder:text-white/20" 
                                />
                                <Button 
                                    variant="outline" 
                                    className="h-14 rounded-2xl border-white/20 text-white font-black uppercase italic tracking-widest hover:bg-white/5" 
                                    onClick={() => router.push(`/gaming/tictactoe/${joinCode}`)} 
                                    disabled={joinCode.length < 6}
                                >
                                    Connect to Duel
                                </Button>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}

function InstructionsModal() {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full bg-white/10 h-10 w-10 text-white"><HelpCircle className="h-5 w-5" /></Button>
            </DialogTrigger>
            <DialogContent className="rounded-[2.5rem] w-[94vw] max-w-2xl border-none shadow-2xl p-0 overflow-hidden bg-background">
                <DialogHeader className="bg-orange-600 p-6 text-white text-center">
                    <Hash className="h-10 w-10 mx-auto mb-2" />
                    <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter text-white">How to Play</DialogTitle>
                    <DialogDescription className="text-white/80 font-medium italic">Brief guide to securing the X and O grid.</DialogDescription>
                </DialogHeader>
                <div className="p-8 space-y-6">
                    <div className="space-y-4">
                        <ul className="space-y-3">
                            <li className="flex items-start gap-3">
                                <span className="h-5 w-5 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-[10px] font-black shrink-0">1</span>
                                <p className="text-sm font-medium">Take turns placing your <span className="font-bold text-orange-600">Symbol</span> (X or O) in the grid.</p>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="h-5 w-5 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-[10px] font-black shrink-0">2</span>
                                <p className="text-sm font-medium">Align <span className="font-bold text-orange-600">3 symbols</span> in a row (vertical, horizontal, or diagonal).</p>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="h-5 w-5 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-[10px] font-black shrink-0">3</span>
                                <p className="text-sm font-medium">Block your opponent while completing your own line.</p>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="h-5 w-5 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-[10px] font-black shrink-0">4</span>
                                <p className="text-sm font-medium">Goal: Be the <span className="font-bold text-orange-600">first</span> to secure a line of three.</p>
                            </li>
                        </ul>
                    </div>

                    <div className="bg-orange-50 p-4 rounded-2xl border border-orange-100 flex items-start gap-3">
                        <CheckCircle2 className="h-5 w-5 text-orange-600 shrink-0 mt-0.5" />
                        <p className="text-xs font-bold text-orange-900 italic">Winning: Speed and defense are key in high-stakes duels! 🏆</p>
                    </div>
                </div>
                <DialogFooter className="p-6 pt-0">
                    <DialogClose asChild>
                        <Button className="w-full rounded-xl uppercase font-black tracking-tighter bg-orange-600 text-white">Understood</Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
