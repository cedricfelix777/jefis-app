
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
    Hash,
    ChevronDown,
    User,
    Users,
    Award,
    Clock,
    Scissors,
    Dices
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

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
    { userName: "Alpha_Node", score: 1600 },
    { userName: "Omega_7", score: 1450 },
    { userName: "Pixel_Master", score: 1300 },
    { userName: "Cloud_Runner", score: 1200 },
    { userName: "Silent_Strike", score: 1050 }
];

export default function GamingZoneHub() {
    const { user, firestore } = useFirebase();
    const [mounted, setMounted] = useState(false);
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
            title: 'Classic Checkers', 
            description: 'Beat the computer in a strategic battle of jumps.', 
            icon: Grid3X3, 
            href: '/gaming/checkers', 
            color: 'text-red-500', 
            bg: 'bg-red-500/5', 
            border: 'border-red-500/20',
            meta: { mode: 'Single / Multi', difficulty: 'Medium', time: '5 min' },
            rules: "Jump over opponent pieces to capture. Mandatory jumps. Reach the other side to King your piece."
        },
        { 
            id: 'last-card', 
            title: 'Last Card', 
            description: 'A fun card game where you match colors and numbers.', 
            icon: Layers, 
            href: '/gaming/last-card', 
            color: 'text-emerald-500', 
            bg: 'bg-emerald-500/5', 
            border: 'border-emerald-500/20',
            meta: { mode: 'Single / Multi', difficulty: 'Easy', time: '5 min' },
            rules: "Play cards matching suit or number. Stack +2 penalties. Shout 'Last Card!' when you have one card left."
        },
        { 
            id: 'swap-puzzle', 
            title: 'Swap Puzzle', 
            description: 'Fix broken pictures by swapping or rotating tiles.', 
            icon: Puzzle, 
            href: '/gaming/swap-puzzle', 
            color: 'text-primary', 
            bg: 'bg-primary/5', 
            border: 'border-primary/20',
            meta: { mode: 'Single', difficulty: 'Medium', time: '5 min' },
            rules: "Tap pieces to swap or rotate them. Complete the image before time runs out."
        },
        { 
            id: 'memory', 
            title: 'Recall Race', 
            description: 'Watch the pattern and repeat it as fast as you can.', 
            icon: Brain, 
            href: '/gaming/memory', 
            color: 'text-pink-500', 
            bg: 'bg-pink-500/5', 
            border: 'border-pink-500/20',
            meta: { mode: 'Single / Multi', difficulty: 'Hard', time: '3 min' },
            rules: "Watch the grid light up in a pattern. Repeat it exactly. Speed increases every round."
        },
        { 
            id: 'logo-crush', 
            title: 'Logo Match', 
            description: 'Match brand nodes in this high-speed tactical puzzle.', 
            icon: Dices, 
            href: '/gaming/logo-crush', 
            color: 'text-blue-500', 
            bg: 'bg-blue-500/5', 
            border: 'border-blue-500/20',
            meta: { mode: 'Single', difficulty: 'Medium', time: '3 min' },
            rules: "Identify matching brands and connect them within the time limit. Accuracy increases your XP."
        },
        { 
            id: 'tictactoe', 
            title: 'X and O', 
            description: 'Challenge friends in a real-time tactical duel.', 
            icon: Hash, 
            href: '/gaming/tictactoe', 
            color: 'text-orange-500', 
            bg: 'bg-orange-500/5', 
            border: 'border-orange-500/20',
            meta: { mode: 'Multiplayer', difficulty: 'Easy', time: '2 min' },
            rules: "Standard Tic-Tac-Toe. Get three in a row to win. Speed and focus are key."
        },
        { 
            id: 'rps', 
            title: 'Rock Paper Scissors', 
            description: 'The ultimate tactical duel of luck and mind reading.', 
            icon: Scissors, 
            href: '/gaming/rps', 
            color: 'text-purple-500', 
            bg: 'bg-purple-500/5', 
            border: 'border-purple-500/20',
            meta: { mode: 'Single / Multi', difficulty: 'Easy', time: '1 min' },
            rules: "Choose your tool. Rock beats Scissors, Scissors beat Paper, Paper beats Rock."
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
                        <p className="text-muted-foreground text-sm font-medium mt-1 uppercase tracking-widest">Tactical Arena • 7 High Precision Games</p>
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

            {/* Daily Challenge Banner */}
            <Card className="bg-gradient-to-r from-indigo-600 to-purple-600 border-none text-white rounded-[2.5rem] overflow-hidden relative shadow-2xl group cursor-pointer" onClick={() => router.push('/gaming/memory')}>
                <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12 transition-transform group-hover:scale-110"><Zap className="h-48 w-48" /></div>
                <CardContent className="p-10 flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
                    <div className="space-y-3 text-center md:text-left">
                        <div className="bg-white/20 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/30 inline-flex items-center gap-2">
                            <Sparkles className="h-4 w-4 text-yellow-400 animate-pulse" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Daily Arena Protocol</span>
                        </div>
                        <h2 className="text-4xl font-black italic uppercase tracking-tighter leading-none">The Memory Sprint</h2>
                        <p className="text-indigo-100/80 font-medium max-w-sm italic">"Complete Level 15 in Recall Race before midnight to earn triple XP nodes."</p>
                    </div>
                    <div className="flex flex-col items-center gap-4">
                        <div className="bg-black/20 p-4 rounded-3xl backdrop-blur-md border border-white/10 text-center min-w-[140px]">
                            <p className="text-[9px] font-bold uppercase opacity-60">Refreshing In</p>
                            <p className="text-2xl font-black font-mono">08:42:15</p>
                        </div>
                        <Button className="rounded-2xl h-14 px-8 bg-white text-indigo-600 font-black uppercase italic tracking-widest shadow-xl">Accept Challenge</Button>
                    </div>
                </CardContent>
            </Card>

            <Tabs defaultValue="arena" className="w-full">
                <TabsList className="grid w-full grid-cols-2 h-14 p-1 bg-muted/50 rounded-2xl border-none shadow-inner mb-8 max-w-md mx-auto">
                    <TabsTrigger value="arena" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
                        <Gamepad2 className="h-3.5 w-3.5" /> Battle Arena
                    </TabsTrigger>
                    <TabsTrigger value="leaderboard" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
                        <Award className="h-3.5 w-3.5" /> Hall of Fame
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="arena" className="m-0">
                    <div className="grid lg:grid-cols-12 gap-10">
                        <div className="lg:col-span-8 grid md:grid-cols-2 gap-6 h-fit">
                            {games.map((game) => (
                                <Card key={game.id} className={cn(
                                    "h-full hover:shadow-2xl transition-all hover:-translate-y-1 border-2 relative overflow-hidden group bg-card",
                                    game.border
                                )}>
                                    <CardHeader className="p-6">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 shadow-inner", game.bg, game.color)}>
                                                <game.icon className="h-6 w-6" />
                                            </div>
                                            <div className="flex flex-col items-end gap-1">
                                                <Badge variant="outline" className="text-[8px] font-black uppercase border-primary/20 text-primary">v1.3 Ready</Badge>
                                            </div>
                                        </div>
                                        <CardTitle className="text-2xl font-black italic uppercase tracking-tighter leading-none">{game.title}</CardTitle>
                                        <CardDescription className="font-medium text-xs leading-relaxed mt-2 opacity-60 italic">"{game.description}"</CardDescription>
                                        
                                        <div className="flex flex-wrap gap-2 pt-4">
                                            <Badge className="bg-muted text-muted-foreground text-[8px] uppercase font-black px-2 h-5 border-none flex items-center gap-1">
                                                <Users className="h-2 w-2" /> {game.meta.mode}
                                            </Badge>
                                            <Badge className={cn(
                                                "text-[8px] uppercase font-black px-2 h-5 border-none text-white",
                                                game.meta.difficulty === 'Easy' ? 'bg-green-500' : game.meta.difficulty === 'Medium' ? 'bg-orange-500' : 'bg-red-500'
                                            )}>
                                                {game.meta.difficulty}
                                            </Badge>
                                        </div>
                                    </CardHeader>
                                    
                                    <CardFooter className="px-6 pb-6 pt-2">
                                        <Link href={game.href} className="w-full">
                                            <Button className={cn("w-full rounded-xl font-black uppercase italic tracking-widest gap-2 shadow-lg", game.color.replace('text', 'bg'), "text-white")}>
                                                Battle Now <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                            </Button>
                                        </Link>
                                    </CardFooter>
                                </Card>
                            ))}
                        </div>

                        <div className="lg:col-span-4 space-y-6">
                            <Card className="rounded-[2.5rem] bg-slate-900 text-white p-8 border-none shadow-2xl relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12"><Trophy className="h-32 w-32" /></div>
                                <div className="relative z-10 space-y-6">
                                    <h3 className="text-2xl font-black italic uppercase tracking-tighter">Arena Leaders</h3>
                                    <div className="space-y-4">
                                        {MOCK_LEADERBOARD.slice(0, 5).map((rank, i) => (
                                            <div key={i} className={cn(
                                                "flex items-center justify-between p-3 rounded-2xl border border-white/5",
                                                i === 0 ? "bg-primary text-white shadow-xl scale-105" : "bg-white/5"
                                            )}>
                                                <div className="flex items-center gap-3">
                                                    <span className="font-black italic opacity-40 text-sm w-4">#{i+1}</span>
                                                    <span className="text-xs font-bold truncate max-w-[100px]">{rank.userName}</span>
                                                </div>
                                                <span className={cn("text-xs font-black italic", i === 0 ? "text-white" : "text-primary")}>{rank.score}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </Card>

                            <Card className="rounded-[2.5rem] bg-primary/5 p-6 border-2 border-dashed border-primary/20">
                                <CardHeader className="p-0 mb-3">
                                    <CardTitle className="text-sm font-black uppercase flex items-center gap-2 text-primary">
                                        <Info className="h-4 w-4" /> Gaming Guidelines
                                    </CardTitle>
                                </CardHeader>
                                <div className="space-y-4">
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black uppercase text-primary leading-none">Level Sync</p>
                                        <p className="text-[11px] font-medium text-muted-foreground leading-relaxed italic">All progression is saved to your Jefis node automatically. You can resume matches on any verified device.</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black uppercase text-primary leading-none">XP Protocol</p>
                                        <p className="text-[11px] font-medium text-muted-foreground leading-relaxed italic">Winning high-tier levels increases your ecosystem rank, unlocking exclusive badge frames.</p>
                                    </div>
                                </div>
                            </Card>
                        </div>
                    </div>
                </TabsContent>

                <TabsContent value="leaderboard" className="animate-in slide-in-from-bottom-2">
                    <Card className="rounded-[3rem] border-none shadow-2xl overflow-hidden bg-card max-w-2xl mx-auto">
                        <CardHeader className="bg-primary p-10 text-white text-center">
                            <Trophy className="h-12 w-12 mx-auto mb-2 animate-bounce" />
                            <CardTitle className="text-4xl font-black italic uppercase tracking-tighter leading-none">Global Rankings</CardTitle>
                            <CardDescription className="text-white/60 font-bold uppercase tracking-widest">Seasonal Tactical Standings</CardDescription>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="divide-y">
                                {MOCK_LEADERBOARD.map((rank, i) => (
                                    <div key={i} className="flex items-center justify-between p-6 hover:bg-muted/30 transition-colors">
                                        <div className="flex items-center gap-6">
                                            <span className={cn(
                                                "w-8 h-8 rounded-lg flex items-center justify-center font-black italic",
                                                i === 0 ? "bg-yellow-400 text-yellow-900" : 
                                                i === 1 ? "bg-slate-300 text-slate-700" : 
                                                i === 2 ? "bg-amber-600 text-amber-50" : "bg-muted text-muted-foreground"
                                            )}>
                                                {i + 1}
                                            </span>
                                            <div className="flex items-center gap-3">
                                                <Avatar className="h-10 w-10 border-2">
                                                    <AvatarFallback className="font-bold">{rank.userName[0]}</AvatarFallback>
                                                </Avatar>
                                                <p className="font-bold text-lg">{rank.userName}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-2xl font-black italic tracking-tighter text-primary leading-none">{rank.score}</p>
                                            <p className="text-[9px] font-black uppercase opacity-30 mt-1">Tactical XP</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
