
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
    Clock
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
            id: 'circuit', 
            title: 'Circuit Connect', 
            description: 'Connect wires to turn on the power. 20 Levels!', 
            icon: Zap, 
            href: '/gaming/circuit', 
            color: 'text-teal-500', 
            bg: 'bg-teal-500/5', 
            border: 'border-teal-500/20',
            meta: { mode: 'Single', difficulty: 'Medium', time: '5 min' },
            rules: "Rotate pipe segments to connect the power source to all terminals. 20 levels, increasing complexity."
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
                                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Haptic Intensity</Label>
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
                                                <Badge variant="outline" className="text-[8px] font-black uppercase border-primary/20 text-primary">v1.2 Active</Badge>
                                                <span className="text-[8px] font-black uppercase text-muted-foreground opacity-60">Avg {game.meta.time}</span>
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
                                            <Badge variant="outline" className="text-[8px] uppercase font-black px-2 h-5 flex items-center gap-1 border-muted-foreground/20">
                                                <Clock className="h-2 w-2" /> {game.meta.time}
                                            </Badge>
                                        </div>
                                    </CardHeader>
                                    
                                    <CardContent className="px-6 pb-2">
                                        <Accordion type="single" collapsible className="w-full">
                                            <AccordionItem value="rules" className="border-none">
                                                <AccordionTrigger className="hover:no-underline py-2 group">
                                                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest opacity-40 group-hover:opacity-100 transition-opacity">
                                                        <Info className="h-3 w-3" /> How to Play
                                                    </div>
                                                </AccordionTrigger>
                                                <AccordionContent className="pt-2 text-xs font-medium italic leading-relaxed text-muted-foreground border-t border-dashed">
                                                    {game.rules}
                                                </AccordionContent>
                                            </AccordionItem>
                                        </Accordion>
                                    </CardContent>

                                    <CardFooter className="px-6 pb-6 pt-2 flex items-center justify-between">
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
                                    <h3 className="text-2xl font-black italic uppercase tracking-tighter">Arena Leader</h3>
                                    <div className="space-y-4">
                                        {MOCK_LEADERBOARD.slice(0, 3).map((rank, i) => (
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
                                    <p className="text-[9px] font-bold uppercase tracking-widest opacity-40 text-center">Top performers this week</p>
                                </div>
                            </Card>

                            <Card className="rounded-[2.5rem] bg-primary/5 p-6 border-2 border-dashed border-primary/20">
                                <CardHeader className="p-0 mb-3">
                                    <CardTitle className="text-sm font-black uppercase flex items-center gap-2 text-primary">
                                        <Info className="h-4 w-4" /> Pro Tactics
                                    </CardTitle>
                                </CardHeader>
                                <div className="space-y-4">
                                    <Tip label="Mandatory Jumps" desc="In Checkers, if you can jump an opponent, you MUST do it. Use it to bait traps!" />
                                    <Tip label="Pattern Focus" desc="Memory Recall speed increases. Focus on groups of 3 numbers to recall faster." />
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
                        <CardFooter className="p-8 bg-muted/20 text-center">
                            <p className="text-[10px] font-black uppercase tracking-widest opacity-40 w-full text-center">Updated every 60 minutes across all nodes.</p>
                        </CardFooter>
                    </Card>
                </TabsContent>
            </Tabs>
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
