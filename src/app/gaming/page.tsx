'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
    Gamepad2, 
    ArrowRight, 
    Zap, 
    Brain, 
    Layers, 
    Grid3X3, 
    Settings2, 
    Volume2, 
    Vibrate,
    Sparkles,
    Puzzle,
    WifiOff,
    Trophy,
    Loader2,
    Music,
    Info,
    Hash
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { audioManager, type GameSettings } from '@/lib/audio-manager';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';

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

export default function GamingZoneHub() {
    const { user, firestore } = useFirebase();
    const [mounted, setMounted] = useState(false);
    const [settings, setSettings] = useLocalStorage<GameSettings>('gameSettings', DEFAULT_SETTINGS);
    const [leaderboardGame, setLeaderboardGame] = useState('checkers');
    const { toast } = useToast();

    useEffect(() => {
        setMounted(true);
    }, []);

    const statsQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, 'users', user.uid, 'gameStats');
    }, [user, firestore]);
    const { data: userStats } = useCollection(statsQuery);

    const leaderboardQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(
            collection(firestore, 'global_leaderboards', leaderboardGame, 'rankings'),
            orderBy('score', 'desc'),
            limit(10)
        );
    }, [firestore, leaderboardGame]);
    const { data: leaderboard, isLoading: isLeaderboardLoading } = useCollection(leaderboardQuery);

    const updateSetting = (key: keyof GameSettings, value: any) => {
        const newSettings = { ...settings, [key]: value };
        setSettings(newSettings);
        setTimeout(() => audioManager.refreshSettings(), 100);
    };

    const games = [
        { id: 'swap-puzzle', title: 'Swap Puzzle', description: 'Fix broken pictures by swapping or rotating tiles.', icon: Puzzle, href: '/gaming/swap-puzzle', color: 'text-primary', bg: 'bg-primary/5', border: 'border-primary/20' },
        { id: 'checkers', title: 'Classic Checkers', description: 'Beat the computer in a strategic battle of jumps.', icon: Grid3X3, href: '/gaming/checkers', color: 'text-red-500', bg: 'bg-red-500/5', border: 'border-red-500/20' },
        { id: 'last-card', title: 'Last Card', description: 'A fun card game where you match colors and numbers.', icon: Layers, href: '/gaming/last-card', color: 'text-emerald-500', bg: 'bg-emerald-500/5', border: 'border-emerald-500/20' },
        { id: 'memory', title: 'Recall Race', description: 'Watch the pattern and repeat it as fast as you can.', icon: Brain, href: '/gaming/memory', color: 'text-pink-500', bg: 'bg-pink-500/5', border: 'border-pink-500/20' },
        { id: 'circuit', title: 'Circuit Connect', description: 'Connect wires to turn on the power. 20 Levels!', icon: Zap, href: '/gaming/circuit', color: 'text-teal-500', bg: 'bg-teal-500/5', border: 'border-teal-500/20' },
        { id: 'tictactoe', title: 'X and O', description: 'Challenge friends in a real-time tactical duel.', icon: Hash, href: '/gaming/tictactoe', color: 'text-orange-500', bg: 'bg-orange-500/5', border: 'border-orange-500/20' },
    ];

    if (!mounted) return <div className="h-screen flex items-center justify-center bg-slate-950"><Loader2 className="animate-spin text-primary h-12 w-12" /></div>;

    return (
        <div className="container max-w-7xl mx-auto py-12 px-4 pb-32 space-y-12 animate-in fade-in duration-500">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex items-center gap-4">
                    <div className="h-16 w-16 bg-primary/10 rounded-[1.5rem] flex items-center justify-center text-primary shadow-inner border border-primary/10">
                        <Gamepad2 className="h-8 w-8" />
                    </div>
                    <div>
                        <h1 className="text-4xl font-black italic uppercase tracking-tighter text-primary leading-none">Gaming Hub</h1>
                        <p className="text-muted-foreground text-sm font-medium mt-1 uppercase tracking-widest">Tactical Arena • High Precision Play</p>
                    </div>
                </div>

                <div className="flex gap-2">
                    <Dialog>
                        <DialogTrigger asChild>
                            <Button variant="outline" className="rounded-full gap-2 border-primary/20 h-12 px-6 shadow-sm">
                                <Settings2 className="h-4 w-4" /> Game Console
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="rounded-[2.5rem] max-w-lg bg-card p-0 overflow-hidden border-none shadow-2xl">
                            <div className="bg-primary p-8 text-white">
                                <h2 className="text-3xl font-black italic uppercase tracking-tighter">Audio & Haptics</h2>
                                <p className="text-[10px] font-bold uppercase tracking-widest opacity-80 mt-1">Tailor your sensory experience</p>
                            </div>
                            
                            <ScrollArea className="max-h-[60vh] p-8 space-y-10">
                                <section className="space-y-6">
                                    <div className="flex items-center justify-between border-b pb-4">
                                        <div className="space-y-0.5">
                                            <Label className="text-sm font-bold flex items-center gap-2"><Music className="h-4 w-4 text-primary"/> BGM (Background Music)</Label>
                                            <p className="text-[10px] text-muted-foreground italic">Music that loops softly while you play.</p>
                                        </div>
                                        <Switch checked={settings.musicEnabled} onCheckedChange={(v) => updateSetting('musicEnabled', v)} />
                                    </div>
                                    <div className="flex items-center justify-between border-b pb-4">
                                        <div className="space-y-0.5">
                                            <Label className="text-sm font-bold flex items-center gap-2"><Volume2 className="h-4 w-4 text-primary"/> SFX (Sound Effects)</Label>
                                            <p className="text-[10px] text-muted-foreground italic">Sounds for clicks, wins, and matches.</p>
                                        </div>
                                        <Switch checked={settings.soundEnabled} onCheckedChange={(v) => updateSetting('soundEnabled', v)} />
                                    </div>
                                    <div className="flex items-center justify-between border-b pb-4">
                                        <div className="space-y-0.5">
                                            <Label className="text-sm font-bold flex items-center gap-2"><Vibrate className="h-4 w-4 text-primary"/> Physical Feedback</Label>
                                            <p className="text-[10px] text-muted-foreground italic">Vibration when you win or tap tiles.</p>
                                        </div>
                                        <Switch checked={settings.hapticEnabled} onCheckedChange={(v) => updateSetting('hapticEnabled', v)} />
                                    </div>
                                </section>

                                <section className="space-y-6">
                                    <div className="space-y-3">
                                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Haptic Strength</Label>
                                        <div className="grid grid-cols-3 gap-2">
                                            {['Gentle', 'Normal', 'Strong'].map(level => (
                                                <Button 
                                                    key={level} 
                                                    variant={settings.hapticIntensity === level ? 'default' : 'outline'}
                                                    className="h-10 rounded-xl text-[10px] font-black uppercase"
                                                    onClick={() => updateSetting('hapticIntensity', level)}
                                                >
                                                    {level}
                                                </Button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Global Volume</Label>
                                        <Slider 
                                            value={[settings.volume]} 
                                            max={100} 
                                            step={5} 
                                            onValueChange={(v) => updateSetting('volume', v[0])} 
                                        />
                                    </div>
                                </section>
                            </ScrollArea>
                            
                            <div className="p-4 border-t bg-muted/20 text-center">
                                <DialogClose asChild>
                                    <Button variant="ghost" className="font-black uppercase text-[10px] tracking-widest">Apply & Exit</Button>
                                </DialogClose>
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>
            </header>

            <div className="grid lg:grid-cols-12 gap-10">
                <div className="lg:col-span-8 grid md:grid-cols-2 gap-6 h-fit">
                    {games.map((game) => {
                        const stat = userStats?.find(s => s.id === game.id);
                        return (
                            <Link key={game.id} href={game.href}>
                                <Card className={cn(
                                    "h-full hover:shadow-2xl transition-all hover:-translate-y-1 cursor-pointer group relative overflow-hidden border-2",
                                    game.border
                                )}>
                                    <CardHeader className="p-6">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 shadow-inner", game.bg, game.color)}>
                                                <game.icon className="h-6 w-6" />
                                            </div>
                                            <Badge variant="outline" className="text-[8px] font-black uppercase">v1.1 Active</Badge>
                                        </div>
                                        <CardTitle className="text-2xl font-black italic uppercase tracking-tighter leading-none">{game.title}</CardTitle>
                                        <CardDescription className="font-medium text-xs leading-relaxed mt-2 opacity-60 italic">"{game.description}"</CardDescription>
                                    </CardHeader>
                                    <CardFooter className="px-6 pb-6 pt-0 flex items-center justify-between">
                                        <div className={cn("flex items-center font-black text-[10px] uppercase tracking-[0.2em]", game.color)}>
                                            Play Now <ArrowRight className="ml-2 h-3 w-3 group-hover:translate-x-2 transition-transform" />
                                        </div>
                                    </CardFooter>
                                </Card>
                            </Link>
                        );
                    })}
                </div>

                <div className="lg:col-span-4 space-y-6">
                    <Card className="rounded-[2.5rem] bg-slate-900 text-white p-8 border-none shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12"><Trophy className="h-32 w-32" /></div>
                        <div className="relative z-10 space-y-4">
                            <h3 className="text-2xl font-black italic uppercase tracking-tighter">Hall of Fame</h3>
                            <div className="bg-white/5 p-4 rounded-2xl border border-white/5 space-y-3">
                                {isLeaderboardLoading ? (
                                    <Loader2 className="animate-spin h-6 w-6 mx-auto opacity-20" />
                                ) : leaderboard?.slice(0, 5).map((rank, i) => (
                                    <div key={rank.id} className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <span className="font-black italic opacity-30 text-xs w-4">#{i+1}</span>
                                            <span className="text-xs font-bold truncate max-w-[100px]">{rank.userName}</span>
                                        </div>
                                        <span className="text-xs font-black text-primary italic">{rank.score}</span>
                                    </div>
                                ))}
                            </div>
                            <p className="text-[9px] font-bold uppercase tracking-widest opacity-40 text-center">Top performers this week</p>
                        </div>
                    </Card>

                    <Card className="rounded-[2.5rem] bg-primary/5 p-6 border-2 border-dashed border-primary/20">
                        <CardHeader className="p-0 mb-3">
                            <CardTitle className="text-sm font-black uppercase flex items-center gap-2 text-primary">
                                <Info className="h-4 w-4" /> Usage Tips
                            </CardTitle>
                        </CardHeader>
                        <div className="space-y-4">
                            <Tip label="Battery Saver" desc="Turn off haptics in the console to save phone power." />
                            <Tip label="Local Logic" desc="Games run in your browser for zero lag during solo play." />
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}

function Tip({ label, desc }: any) {
    return (
        <div className="space-y-0.5">
            <p className="text-[10px] font-black uppercase text-primary leading-none">{label}</p>
            <p className="text-[11px] font-medium text-muted-foreground leading-relaxed italic">{desc}</p>
        </div>
    )
}
