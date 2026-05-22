'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
    Download,
    Trash2,
    Sparkles,
    Puzzle,
    CloudDownload,
    WifiOff,
    Trophy,
    Users,
    ChevronRight,
    Loader2
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { audioManager, type GameSettings } from '@/lib/audio-manager';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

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
    const [settings, setSettings] = useLocalStorage<GameSettings>('gameSettings', DEFAULT_SETTINGS);
    const [isOfflineSynced, setIsOfflineSynced] = useLocalStorage('jefis-offline-games', false);
    const [syncProgress, setSyncProgress] = useState(0);
    const [isSyncing, setIsSyncing] = useState(false);
    const [leaderboardGame, setLeaderboardGame] = useState('checkers');
    const { toast } = useToast();

    // Fetch user progress for "Your Best" badges
    const statsQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, 'users', user.uid, 'gameStats');
    }, [user, firestore]);
    const { data: userStats } = useCollection(statsQuery);

    // Fetch Global Leaderboard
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
        audioManager.refreshSettings();
    };

    const games = [
        { id: 'swap-puzzle', title: 'Swap Puzzle', description: 'Reconstruct fragmented images in a high-speed logic race.', icon: Puzzle, href: '/gaming/swap-puzzle', color: 'text-primary', bg: 'bg-primary/5', border: 'border-primary/20' },
        { id: 'checkers', title: 'Classic Checkers', description: 'Battle for the board in this high-stakes strategy game with local AI.', icon: Grid3X3, href: '/gaming/checkers', color: 'text-red-500', bg: 'bg-red-500/5', border: 'border-red-500/20' },
        { id: 'last-card', title: 'Last Card', description: 'Tactical card battle. Offline solo play against Estel logic.', icon: Layers, href: '/gaming/last-card', color: 'text-emerald-500', bg: 'bg-emerald-500/5', border: 'border-emerald-500/20' },
        { id: 'memory', title: 'Pattern Recall', description: 'Test your focus. Local compute ensures zero-lag flash sequence.', icon: Brain, href: '/gaming/memory', color: 'text-pink-500', bg: 'bg-pink-500/5', border: 'border-pink-500/20' },
        { id: 'circuit', title: 'Circuit Connect', description: 'Rotate terminals locally to restore power. 100 levels!', icon: Zap, href: '/gaming/circuit', color: 'text-teal-500', bg: 'bg-teal-500/5', border: 'border-teal-500/20' },
    ];

    return (
        <div className="container max-w-7xl mx-auto py-12 px-4 pb-32 space-y-12">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex items-center gap-4">
                    <div className="h-16 w-16 bg-primary/10 rounded-[1.5rem] flex items-center justify-center text-primary shadow-inner">
                        <Gamepad2 className="h-8 w-8" />
                    </div>
                    <div>
                        <h1 className="text-4xl font-black italic uppercase tracking-tighter text-primary leading-none">Gaming Hub</h1>
                        <p className="text-muted-foreground text-sm font-medium mt-1">High-speed local play. Global tactical mastery.</p>
                    </div>
                </div>

                <div className="flex gap-2">
                    <Dialog>
                        <DialogTrigger asChild>
                            <Button variant="outline" className="rounded-full gap-2 border-primary/20 h-12 px-6 shadow-sm">
                                <Settings2 className="h-4 w-4" /> Console
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="rounded-[2.5rem] max-w-lg bg-slate-900 text-white border-white/10 p-0 overflow-hidden">
                            <div className="p-8 pb-4 flex items-center justify-between border-b border-white/5">
                                <h2 className="text-3xl font-black italic uppercase tracking-tighter text-primary">Game Settings</h2>
                            </div>
                            <ScrollArea className="p-8 h-[60vh] space-y-8">
                                <section className="space-y-4">
                                    <h3 className="text-[10px] font-black uppercase tracking-widest text-primary/60">System Sync</h3>
                                    <div className="bg-white/5 p-4 rounded-2xl border border-white/5 space-y-4">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <WifiOff className="h-4 w-4 text-amber-500" />
                                                <span className="text-sm font-bold">Offline Extension</span>
                                            </div>
                                            <Badge className="bg-green-600">Synced</Badge>
                                        </div>
                                    </div>
                                </section>

                                <section className="space-y-4">
                                    <h3 className="text-[10px] font-black uppercase tracking-widest text-primary/60">Audio Console</h3>
                                    <div className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="flex items-center justify-between bg-white/5 p-3 rounded-xl">
                                                <span className="text-[10px] font-black uppercase">SFX</span>
                                                <Switch checked={settings.soundEnabled} onCheckedChange={(v) => updateSetting('soundEnabled', v)} />
                                            </div>
                                            <div className="flex items-center justify-between bg-white/5 p-3 rounded-xl">
                                                <span className="text-[10px] font-black uppercase">BGM</span>
                                                <Switch checked={settings.musicEnabled} onCheckedChange={(v) => updateSetting('musicEnabled', v)} />
                                            </div>
                                        </div>
                                    </div>
                                </section>
                            </ScrollArea>
                            <div className="p-4 bg-black/20 text-center">
                                <DialogClose asChild><Button variant="ghost" className="uppercase font-black text-xs">Exit Console</Button></DialogClose>
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>
            </header>

            <div className="grid lg:grid-cols-12 gap-10">
                {/* Games List */}
                <div className="lg:col-span-8 space-y-8">
                    <div className="grid md:grid-cols-2 gap-6">
                        {games.map((game) => {
                            const stat = userStats?.find(s => s.id === game.id);
                            const bestScore = stat?.bestScore || stat?.totalPoints || stat?.maxLevel || 0;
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
                                                {bestScore > 0 && (
                                                    <div className="bg-primary/10 text-primary px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest flex items-center gap-1">
                                                        <Trophy className="h-3 w-3" /> Best: {bestScore}
                                                    </div>
                                                )}
                                            </div>
                                            <CardTitle className="text-2xl font-black italic uppercase tracking-tighter leading-none">{game.title}</CardTitle>
                                            <CardDescription className="font-medium text-xs leading-relaxed mt-2 opacity-60 italic">"{game.description}"</CardDescription>
                                        </CardHeader>
                                        <CardFooter className="px-6 pb-6 pt-0 flex items-center justify-between">
                                            <div className={cn("flex items-center font-black text-[10px] uppercase tracking-[0.2em]", game.color)}>
                                                Enter Arena <ArrowRight className="ml-2 h-3 w-3 group-hover:translate-x-2 transition-transform" />
                                            </div>
                                            <div className="flex items-center gap-1.5 opacity-20">
                                                <WifiOff className="h-3 w-3" />
                                                <span className="text-[7px] font-black uppercase">Local Compute</span>
                                            </div>
                                        </CardFooter>
                                    </Card>
                                </Link>
                            );
                        })}
                    </div>
                </div>

                {/* Sidebar: Leaderboards */}
                <div className="lg:col-span-4 space-y-8">
                    <Card className="rounded-[2.5rem] border-none shadow-2xl bg-card overflow-hidden h-fit">
                        <CardHeader className="bg-primary text-white p-8">
                            <div className="flex items-center justify-between mb-4">
                                <Trophy className="h-10 w-10 opacity-20" />
                                <Badge className="bg-white/20 text-white border-none rounded-full h-6 text-[8px] font-black uppercase tracking-widest">Global Ranks</Badge>
                            </div>
                            <CardTitle className="text-2xl font-black italic uppercase tracking-tighter">Leaderboards</CardTitle>
                        </CardHeader>
                        <div className="p-1 bg-muted/50 flex overflow-x-auto scrollbar-hide">
                            {['checkers', 'memory', 'circuit', 'swap-puzzle'].map(g => (
                                <button 
                                    key={g}
                                    onClick={() => setLeaderboardGame(g)}
                                    className={cn(
                                        "px-4 py-2 text-[8px] font-black uppercase tracking-widest transition-all rounded-lg whitespace-nowrap",
                                        leaderboardGame === g ? "bg-background text-primary shadow-sm" : "text-muted-foreground opacity-60"
                                    )}
                                >
                                    {g.replace('-', ' ')}
                                </button>
                            ))}
                        </div>
                        <CardContent className="p-0">
                            {isLeaderboardLoading ? (
                                <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-primary opacity-20" /></div>
                            ) : (
                                <div className="divide-y">
                                    {leaderboard?.map((rank, i) => (
                                        <div key={rank.id} className="p-4 flex items-center justify-between group hover:bg-muted/30 transition-colors">
                                            <div className="flex items-center gap-3">
                                                <span className={cn(
                                                    "text-sm font-black italic w-6",
                                                    i === 0 ? "text-yellow-500" : i === 1 ? "text-slate-400" : i === 2 ? "text-amber-600" : "text-muted-foreground/40"
                                                )}>#{i + 1}</span>
                                                <Avatar className="h-9 w-9 border shadow-sm">
                                                    <AvatarImage src={rank.userAvatar} />
                                                    <AvatarFallback className="text-[10px] font-black">{rank.userName?.[0]}</AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <p className="text-xs font-bold leading-none">{rank.userName}</p>
                                                    <p className="text-[8px] font-black uppercase text-muted-foreground opacity-40 mt-1">Tier: {rank.tier || 'Master'}</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm font-black italic tracking-tighter text-primary">{rank.score}</p>
                                                <p className="text-[7px] font-bold uppercase opacity-30">Points</p>
                                            </div>
                                        </div>
                                    ))}
                                    {(!leaderboard || leaderboard.length === 0) && (
                                        <div className="py-20 text-center opacity-20 italic text-xs">No rankings recorded for this node.</div>
                                    )}
                                </div>
                            )}
                        </CardContent>
                        <div className="p-6 bg-muted/20 border-t text-center">
                            <Button variant="ghost" className="w-full rounded-xl text-[9px] font-black uppercase tracking-widest gap-2 opacity-60 hover:opacity-100" asChild>
                                <Link href="/gaming/leaderboards">View All Rankings <ChevronRight className="h-3 w-3" /></Link>
                            </Button>
                        </div>
                    </Card>

                    <Card className="rounded-[2.5rem] bg-indigo-950 text-white p-8 border-none shadow-xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12 transition-transform group-hover:scale-110"><Zap className="h-24 w-24 text-primary" /></div>
                        <div className="relative z-10 space-y-4">
                            <h4 className="text-xl font-black italic uppercase tracking-tighter flex items-center gap-2">
                                <Sparkles className="h-5 w-5 text-primary" /> Tactical Mastery
                            </h4>
                            <p className="text-[11px] font-medium leading-relaxed italic opacity-80">
                                "Compete in global tactical duels to earn XP. Your score is automatically synced to the Jefis cloud network upon each victory. Dominate the board."
                            </p>
                            <div className="pt-2 flex items-center gap-2">
                                <ShieldCheck className="h-4 w-4 text-primary" />
                                <span className="text-[8px] font-black uppercase tracking-widest">Score Verification Protocol 1.0</span>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}