'use client';

import React, { useState, useEffect, useTransition } from 'react';
import { Card, CardDescription, CardHeader, CardTitle, CardFooter, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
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
    Puzzle,
    Trophy,
    Loader2,
    Music,
    Info,
    Hash,
    ChevronRight
} from 'lucide-react';
import { Link, useRouter } from '@/navigation';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { audioManager, type GameSettings } from '@/lib/audio-manager';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { m, AnimatePresence } from 'framer-motion';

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

const MOCK_LEADERBOARD = [
    { userName: "Babu_Gaming", score: 2450 },
    { userName: "TacticalZ", score: 2100 },
    { userName: "Estel_Pro", score: 1980 },
    { userName: "Mwanza_King", score: 1850 },
    { userName: "Jefis_Player", score: 1720 },
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15 // Sequential entrance to reduce initial CPU load
    }
  }
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

export default function GamingZoneHub() {
    const router = useRouter();
    const [mounted, setMounted] = useState(false);
    const [isPending, startTransition] = useTransition();
    const [settings, setSettings] = useLocalStorage<GameSettings>('gameSettings', DEFAULT_SETTINGS);
    const { toast } = useToast();

    useEffect(() => {
        setMounted(true);
    }, []);

    const updateSetting = (key: keyof GameSettings, value: any) => {
        const newSettings = { ...settings, [key]: value };
        setSettings(newSettings);
        setTimeout(() => audioManager.refreshSettings(), 100);
    };

    const games = [
        { 
            id: 'checkers', 
            title: 'Tactical Checkers', 
            description: 'Beat the Estel AI in a strategic battle of forced jumps.', 
            icon: Grid3X3, 
            href: '/gaming/checkers', 
            color: 'text-red-500', 
            bg: 'bg-red-500/5', 
            border: 'border-red-500/20',
            meta: { mode: 'Solo / Multi', difficulty: 'Medium', time: '5m' }
        },
        { 
            id: 'last-card', 
            title: 'Last Card Duel', 
            description: 'Synchronous card matching with stacked penalties.', 
            icon: Layers, 
            href: '/gaming/last-card', 
            color: 'text-emerald-500', 
            bg: 'bg-emerald-500/5', 
            border: 'border-emerald-500/20',
            meta: { mode: 'Solo / Multi', difficulty: 'Easy', time: '3m' }
        },
        { 
            id: 'swap-puzzle', 
            title: 'Swap Puzzle', 
            description: 'Restore ecosystem visuals in record time.', 
            icon: Puzzle, 
            href: '/gaming/swap-puzzle', 
            color: 'text-primary', 
            bg: 'bg-primary/5', 
            border: 'border-primary/20',
            meta: { mode: 'Solo Only', difficulty: 'Medium', time: '4m' }
        },
        { 
            id: 'memory', 
            title: 'Recall Race', 
            description: 'Test your neural recall with high-speed patterns.', 
            icon: Brain, 
            href: '/gaming/memory', 
            color: 'text-pink-500', 
            bg: 'bg-pink-500/5', 
            border: 'border-pink-500/20',
            meta: { mode: 'Solo / Multi', difficulty: 'Hard', time: '3m' }
        },
        { 
            id: 'circuit', 
            title: 'Circuit Connect', 
            description: 'Restore grid efficiency by connecting electrical nodes.', 
            icon: Zap, 
            href: '/gaming/circuit', 
            color: 'text-blue-500', 
            bg: 'bg-blue-500/5', 
            border: 'border-blue-500/20',
            meta: { mode: 'Solo / Multi', difficulty: 'Hard', time: '4m' }
        },
        { 
            id: 'tictactoe', 
            title: 'X and O Duel', 
            description: 'High-speed tactical duels in the multiplayer arena.', 
            icon: Hash, 
            href: '/gaming/tictactoe', 
            color: 'text-orange-500', 
            bg: 'bg-orange-500/5', 
            border: 'border-orange-500/20',
            meta: { mode: 'Multiplayer', difficulty: 'Easy', time: '2m' }
        },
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
                        <p className="text-muted-foreground text-sm font-medium mt-1 uppercase tracking-widest">Tactical Arena • RTDB Optimized</p>
                    </div>
                </div>

                <div className="flex gap-2">
                    <Dialog>
                        <DialogTrigger asChild>
                            <Button variant="outline" className="rounded-full gap-2 border-primary/20 h-12 px-6 shadow-sm">
                                <Settings2 className="h-4 w-4" /> Global Console
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="rounded-[2.5rem] max-w-lg bg-card p-0 overflow-hidden border-none shadow-2xl">
                            <DialogHeader className="bg-primary p-8 text-white">
                                <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter">Global Preferences</DialogTitle>
                                <DialogDescription className="text-white/80 font-medium">Adjust ecosystem-wide audio and haptic nodes.</DialogDescription>
                            </DialogHeader>
                            <div className="p-8 space-y-6">
                                <div className="flex items-center justify-between">
                                    <Label className="flex items-center gap-2 font-bold uppercase text-xs"><Music className="h-4 w-4 text-primary"/> Ecosystem BGM</Label>
                                    <Switch checked={settings.musicEnabled} onCheckedChange={(v) => updateSetting('musicEnabled', v)} />
                                </div>
                                <div className="flex items-center justify-between">
                                    <Label className="flex items-center gap-2 font-bold uppercase text-xs"><Volume2 className="h-4 w-4 text-primary"/> Global SFX</Label>
                                    <Switch checked={settings.soundEnabled} onCheckedChange={(v) => updateSetting('soundEnabled', v)} />
                                </div>
                                <div className="flex items-center justify-between">
                                    <Label className="flex items-center gap-2 font-bold uppercase text-xs"><Vibrate className="h-4 w-4 text-primary"/> Haptic Feedback</Label>
                                    <Switch checked={settings.hapticEnabled} onCheckedChange={(v) => updateSetting('hapticEnabled', v)} />
                                </div>
                                <div className="p-4 rounded-xl bg-muted/30 border-2 border-dashed flex items-start gap-3">
                                    <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                                    <p className="text-[10px] font-bold text-muted-foreground leading-relaxed uppercase">
                                        Note: Specific game mechanics are adjusted within each game's own lobby console.
                                    </p>
                                </div>
                            </div>
                            <div className="p-4 border-t bg-muted/20 text-center">
                                <DialogClose asChild><Button variant="ghost" className="w-full font-black uppercase text-xs">Apply & Exit</Button></DialogClose>
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>
            </header>

            <div className="grid lg:grid-cols-12 gap-10">
                <m.div 
                    variants={container}
                    initial="hidden"
                    animate="show"
                    className="lg:col-span-8 grid md:grid-cols-2 gap-6"
                >
                    {games.map((game) => (
                        <m.div key={game.id} variants={item}>
                            <Card 
                                onMouseEnter={() => router.prefetch(game.href)} // Intent-based prefetching
                                onTouchStart={() => router.prefetch(game.href)}
                                className={cn(
                                    "h-full hover:shadow-2xl transition-all hover:-translate-y-1 border-2 relative overflow-hidden group bg-card",
                                    game.border
                                )}
                            >
                                <CardHeader className="p-6">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center shadow-inner", game.bg, game.color)}>
                                            <game.icon className="h-6 w-6" />
                                        </div>
                                        <Badge variant="outline" className="text-[8px] font-black uppercase">{game.meta.time} Match</Badge>
                                    </div>
                                    <CardTitle className="text-2xl font-black italic uppercase tracking-tighter leading-none">{game.title}</CardTitle>
                                    <CardDescription className="font-medium text-xs leading-relaxed mt-2 opacity-60 italic">"{game.description}"</CardDescription>
                                </CardHeader>
                                <CardFooter className="px-6 pb-6 pt-2">
                                    <Button 
                                        className={cn("w-full rounded-xl font-black uppercase italic tracking-widest gap-2 shadow-lg transition-all active:scale-95", game.color.replace('text', 'bg'), "text-white")}
                                        onClick={() => startTransition(() => router.push(game.href))}
                                        disabled={isPending}
                                    >
                                        {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Battle Now <ArrowRight className="h-4 w-4" /></>}
                                    </Button>
                                </CardFooter>
                            </Card>
                        </m.div>
                    ))}
                </m.div>

                <div className="lg:col-span-4 space-y-6">
                    <Card className="rounded-[2.5rem] bg-slate-900 text-white p-8 border-none shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12"><Trophy className="h-32 w-32" /></div>
                        <div className="relative z-10 space-y-6">
                            <h3 className="text-2xl font-black italic uppercase tracking-tighter">Arena Leaders</h3>
                            <div className="space-y-4">
                                {MOCK_LEADERBOARD.map((rank, i) => (
                                    <div key={i} className="flex items-center justify-between p-3 rounded-2xl border border-white/5 bg-white/5 hover:bg-white/10 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <span className="font-black italic opacity-40 text-sm w-4">#{i+1}</span>
                                            <span className="text-xs font-bold truncate max-w-[100px]">{rank.userName}</span>
                                        </div>
                                        <span className="text-xs font-black italic text-primary">{rank.score}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </Card>
                    
                    <Card className="rounded-[2.5rem] bg-primary/5 border-2 border-dashed border-primary/20 p-8 text-center space-y-4">
                         <Zap className="h-8 w-8 text-primary mx-auto animate-pulse" />
                         <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60">High-Velocity Signal Active</p>
                         <p className="text-xs font-medium italic text-muted-foreground leading-relaxed">"The gaming hub uses RTDB Pulse for sub-50ms multiplayer latency. Navigation nodes are pre-hydrated for zero-lag transitions."</p>
                    </Card>
                </div>
            </div>
        </div>
    );
}
