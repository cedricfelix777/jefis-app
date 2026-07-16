'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
    ArrowLeft, 
    Brain, 
    Users, 
    HelpCircle, 
    Zap, 
    Trophy, 
    CheckCircle2, 
    Lock, 
    Settings2,
    Volume2,
    Vibrate,
    Music,
    Sparkles,
    MousePointer2,
    Layers
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { audioManager, type GameSettings } from '@/lib/audio-manager';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription, DialogClose } from '@/components/ui/dialog';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LEVEL_CONFIGS } from '@/lib/level-config';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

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

export default function LastCardLobby() {
    const router = useRouter();
    const { user, firestore } = useFirebase();
    const [view, setViewState] = useState<'mode-selection' | 'level-selection'>('mode-selection');
    const [settings, setSettings] = useLocalStorage<GameSettings>('gameSettings', DEFAULT_SETTINGS);
    
    // Unique Game Settings
    const [autoCall, setAutoCall] = useLocalStorage<boolean>('lastCard_autoCall', true);
    const [density, setDensity] = useLocalStorage<string>('lastCard_density', 'Standard');

    const progressRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, 'users', user.uid, 'gameProgress', 'lastCard', 'soleLevels');
    }, [user, firestore]);

    const { data: progressData } = useCollection(progressRef);

    const completedLevelIds = useMemo(() => {
        if (!progressData) return new Set<number>();
        return new Set(progressData.map(p => parseInt(p.id)));
    }, [progressData]);

    const lastUnlockedLevel = useMemo(() => {
        let max = 1;
        completedLevelIds.forEach(id => {
            if (id + 1 > max) max = id + 1;
        });
        return Math.min(max, 30);
    }, [completedLevelIds]);

    const updateSetting = (key: keyof GameSettings, value: any) => {
        const newSettings = { ...settings, [key]: value };
        setSettings(newSettings);
        setTimeout(() => audioManager.refreshSettings(), 100);
    };

    return (
        <div className="min-h-screen flex flex-col p-4 pb-24 relative overflow-hidden bg-cover bg-fixed" style={{ 
            backgroundImage: 'linear-gradient(135deg, rgba(13, 148, 136, 0.95), rgba(20, 184, 166, 0.95)), url("data:image/svg+xml,%3Csvg width=\'100\' height=\'100\' viewBox=\'0 0 100 100\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M50 0L100 50L50 100L0 50Z\' fill-opacity=\'0.05\' fill=\'%23ffffff\'/%3E%3C/svg%3E")'
        }}>
            <div className="container max-w-4xl mx-auto py-12 text-center space-y-12 z-10">
                <div className="flex items-center justify-between">
                    <Button variant="ghost" onClick={() => router.push('/gaming')} className="rounded-full text-white hover:bg-white/10">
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
                            <DialogContent className="rounded-[2.5rem] max-w-lg bg-card p-0 overflow-hidden border-none shadow-2xl">
                                <DialogHeader className="bg-teal-600 p-8 text-white">
                                    <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter">Last Card Console</DialogTitle>
                                    <DialogDescription className="text-teal-100 font-medium">Tactical environment & card logic tuning.</DialogDescription>
                                </DialogHeader>
                                <div className="p-8 space-y-8">
                                    {/* Game Specific Section */}
                                    <div className="space-y-4">
                                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-teal-600">Card Mechanics</h4>
                                        <div className="flex items-center justify-between">
                                            <Label className="flex items-center gap-2 font-bold uppercase text-xs">Auto-Call "Last Card"</Label>
                                            <Switch checked={autoCall} onCheckedChange={setAutoCall} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs font-bold uppercase opacity-60">Hand Density</Label>
                                            <Select value={density} onValueChange={setDensity}>
                                                <SelectTrigger className="rounded-xl border-none bg-muted/40 shadow-inner">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent className="rounded-xl">
                                                    <SelectItem value="Compact">Compact Mode</SelectItem>
                                                    <SelectItem value="Standard">Standard Stack</SelectItem>
                                                    <SelectItem value="Loose">Immersive Fan</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    <div className="h-px bg-muted border-dashed border-t" />

                                    {/* Global Section */}
                                    <div className="space-y-4">
                                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-teal-600">Global Pulse</h4>
                                        <div className="flex items-center justify-between">
                                            <Label className="flex items-center gap-2 font-bold uppercase text-xs"><Music className="h-4 w-4 text-teal-600"/> Background Music</Label>
                                            <Switch checked={settings.musicEnabled} onCheckedChange={(v) => updateSetting('musicEnabled', v)} />
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <Label className="flex items-center gap-2 font-bold uppercase text-xs"><Volume2 className="h-4 w-4 text-teal-600"/> Sound Effects</Label>
                                            <Switch checked={settings.soundEnabled} onCheckedChange={(v) => updateSetting('soundEnabled', v)} />
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <Label className="flex items-center gap-2 font-bold uppercase text-xs"><Vibrate className="h-4 w-4 text-teal-600"/> Haptic Pulse</Label>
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

                <div className="space-y-4">
                    <h1 className="text-6xl font-black italic uppercase tracking-tighter text-white drop-shadow-lg">Last Card</h1>
                    <p className="text-white/60 uppercase tracking-widest text-xs font-bold">Tactical Card Battle</p>
                </div>

                {view === 'mode-selection' ? (
                    <div className="grid md:grid-cols-2 gap-8 animate-in fade-in">
                        <ModeCard 
                            title="Solo Mode"
                            icon={<Brain className="h-12 w-12 text-white" />}
                            desc="Play against AI opponents. 30 levels of increasing difficulty. Earn XP and climb leaderboards."
                            onClick={() => {
                                audioManager.playSFX('click');
                                setViewState('level-selection');
                            }}
                        />
                        <ModeCard 
                            title="Multiplayer"
                            icon={<Users className="h-12 w-12 text-white" />}
                            desc="Invite 1-3 friends via room code. Real-time sync. Tournament scoring with round wins."
                            onClick={() => router.push('/gaming/last-card/multiplayer')}
                        />
                    </div>
                ) : (
                    <div className="space-y-8 animate-in zoom-in-95">
                        <Button variant="ghost" onClick={() => setViewState('mode-selection')} className="rounded-full text-white hover:bg-white/10">
                            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Modes
                        </Button>
                        
                        <div className="text-center">
                            <h2 className="text-5xl font-black uppercase italic tracking-tighter text-white">Campaign Map</h2>
                            <p className="text-white/40 font-bold text-xs uppercase mt-2 tracking-widest">
                                Completed: {completedLevelIds.size} / 30 Levels
                            </p>
                        </div>

                        <div className="hidden md:grid grid-cols-5 gap-6 pt-8">
                            {LEVEL_CONFIGS['last-card'].map((lvl) => (
                                <LevelCard 
                                    key={lvl.id} 
                                    lvl={lvl} 
                                    isLocked={lvl.id > lastUnlockedLevel}
                                    isCurrent={lvl.id === lastUnlockedLevel}
                                    isCompleted={completedLevelIds.has(lvl.id)}
                                    onPlay={() => {
                                        audioManager.playSFX('click');
                                        router.push(`/gaming/last-card/solo?level=${lvl.id}`);
                                    }}
                                />
                            ))}
                        </div>

                        <div className="md:hidden">
                            <ScrollArea className="w-full pb-4">
                                <div className="flex gap-4 px-4">
                                    {LEVEL_CONFIGS['last-card'].map((lvl) => (
                                        <LevelCard 
                                            key={lvl.id} 
                                            lvl={lvl} 
                                            isLocked={lvl.id > lastUnlockedLevel}
                                            isCurrent={lvl.id === lastUnlockedLevel}
                                            isCompleted={completedLevelIds.has(lvl.id)}
                                            onPlay={() => {
                                                audioManager.playSFX('click');
                                                router.push(`/gaming/last-card/solo?level=${lvl.id}`);
                                            }}
                                        />
                                    ))}
                                </div>
                                <ScrollBar orientation="horizontal" />
                            </ScrollArea>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function ModeCard({ title, icon, desc, onClick }: any) {
    return (
        <Card className="hover:shadow-2xl transition-all cursor-pointer group rounded-[2.5rem] border-2 border-white/20 bg-white/10 backdrop-blur-md text-left text-white overflow-hidden" onClick={onClick}>
            <CardHeader className="p-8 pb-4 flex flex-row items-center gap-6">
                <div className="h-20 w-20 rounded-3xl bg-white/10 flex items-center justify-center transition-transform group-hover:scale-110">
                    {icon}
                </div>
                <CardTitle className="text-3xl font-black uppercase italic tracking-tighter">{title}</CardTitle>
            </CardHeader>
            <CardContent className="p-8 pt-0">
                <p className="text-sm text-white/80 leading-relaxed font-medium">{desc}</p>
                <div className="mt-6 flex items-center text-white font-black uppercase tracking-widest text-xs">
                    Enter Arena <Zap className="ml-2 h-4 w-4 fill-current" />
                </div>
            </CardContent>
        </Card>
    );
}

function LevelCard({ lvl, isLocked, isCurrent, isCompleted, onPlay }: any) {
    return (
        <Card className={cn(
            "relative w-40 h-48 md:w-full md:h-auto flex flex-col items-center justify-center p-6 rounded-[2rem] transition-all border-4",
            isLocked ? "bg-black/40 grayscale opacity-40 border-transparent pointer-events-none" : 
            isCurrent ? "bg-white/10 border-orange-500 shadow-2xl scale-105" :
            isCompleted ? "bg-green-500/10 border-green-500/20" : "bg-white/10 border-white/20 shadow-xl"
        )}>
            {isCompleted && <CheckCircle2 className="absolute top-4 right-4 h-5 w-5 text-green-500" />}
            {isLocked && <Lock className="h-8 w-8 text-white/20 mb-2" />}
            
            <span className="text-3xl font-black italic tracking-tighter mb-1 text-white">{lvl.id}</span>
            <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-4">{lvl.tier}</p>
            
            <Button 
                size="sm" 
                disabled={isLocked}
                onClick={onPlay}
                className={cn(
                    "w-full rounded-xl font-black uppercase tracking-tighter text-[10px]",
                    isCurrent ? "bg-orange-500 text-white shadow-lg animate-pulse" :
                    !isLocked && !isCompleted ? "bg-white text-teal-900 shadow-lg" : "bg-white/5 text-white/40"
                )}
            >
                {isLocked ? "Locked" : (isCurrent ? "Continue" : (isCompleted ? "Replay" : "Start"))}
            </Button>
        </Card>
    );
}

function InstructionsModal() {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full bg-white/10 h-10 w-10 text-white">
                    <HelpCircle className="h-5 w-5" />
                </Button>
            </DialogTrigger>
            <DialogContent className="rounded-[2.5rem] max-w-lg border-none shadow-2xl overflow-hidden p-0 bg-background text-foreground">
                <DialogHeader className="bg-teal-600 p-6 text-white text-center">
                    <HelpCircle className="h-10 w-10 mx-auto mb-2" />
                    <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter">How to Play</DialogTitle>
                    <DialogDescription className="text-white/80 font-medium italic">Rules and tactical guidance for mastering the Last Card table.</DialogDescription>
                </DialogHeader>
                <div className="p-8 space-y-6">
                    <div className="space-y-4">
                        <p className="text-sm font-bold uppercase tracking-widest text-primary">Simple Rules:</p>
                        <ul className="space-y-3">
                            <li className="flex items-start gap-3">
                                <span className="h-5 w-5 rounded-full bg-teal-100 text-teal-600 flex items-center justify-center text-[10px] font-black shrink-0">1</span>
                                <p className="text-sm font-medium">You must play a card that matches the <span className="font-bold text-teal-600">Color (Suit)</span> or the <span className="font-bold text-teal-600">Number (Rank)</span> on the pile.</p>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="h-5 w-5 rounded-full bg-teal-100 text-teal-600 flex items-center justify-center text-[10px] font-black shrink-0">2</span>
                                <p className="text-sm font-medium">Use '2' to make the next player take 2 cards. Use '7' to skip a player's turn.</p>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="h-5 w-5 rounded-full bg-teal-100 text-teal-600 flex items-center justify-center text-[10px] font-black shrink-0">3</span>
                                <p className="text-sm font-medium">Use '8' to reverse the order of play. The game will go backwards!</p>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="h-5 w-5 rounded-full bg-teal-100 text-teal-600 flex items-center justify-center text-[10px] font-black shrink-0">4</span>
                                <p className="text-sm font-medium">When you have only <span className="font-bold text-teal-600">one card left</span>, you must call "Last Card!" or you will be penalized with +2 cards.</p>
                            </li>
                        </ul>
                    </div>

                    <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100 flex items-start gap-3">
                        <Zap className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                        <p className="text-xs font-bold text-amber-900 italic">Goal: Be the first to empty your hand to win the round! 🏆</p>
                    </div>
                </div>
                <DialogFooter className="p-6 pt-0">
                    <DialogClose asChild>
                        <Button className="w-full rounded-xl uppercase font-black tracking-tighter bg-teal-600 text-white">Got It</Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
