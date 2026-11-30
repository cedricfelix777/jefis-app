"use client";

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
    ArrowLeft, 
    Puzzle, 
    Lock, 
    CheckCircle2, 
    Settings2, 
    Zap, 
    Trophy,
    HelpCircle,
    RotateCw,
    ArrowRightLeft,
    Music,
    Volume2,
    Smartphone,
    Eye,
    Ghost,
    Check,
    Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { puzzleImages } from '@/lib/swap-puzzle-data';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { audioManager, type GameSettings } from '@/lib/audio-manager';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription, DialogClose } from '@/components/ui/dialog';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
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

export default function SwapPuzzleLobby() {
    const router = useRouter();
    const { user, firestore } = useFirebase();
    const [settings, setSettings] = useLocalStorage<GameSettings>('gameSettings', DEFAULT_SETTINGS);

    // Unique Puzzle Settings
    const [ghostOverlay, setGhostOverlay] = useLocalStorage<string>('puzzle_ghost', '20%');
    const [snapAlignment, setSnapAlignment] = useLocalStorage<boolean>('puzzle_snap', true);

    const progressRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, 'users', user.uid, 'gameProgress', 'swapPuzzle', 'soleLevels');
    }, [user, firestore]);

    const { data: progressData, isLoading } = useCollection(progressRef);

    const completedLevelIds = useMemo(() => {
        if (!progressData) return new Set<number>();
        return new Set(progressData.map(p => parseInt(p.id)));
    }, [progressData]);

    const lastUnlockedLevel = useMemo(() => {
        let max = 1;
        completedLevelIds.forEach(id => {
            if (id + 1 > max) max = id + 1;
        });
        return Math.min(max, 50);
    }, [completedLevelIds]);

    const updateSetting = (key: keyof GameSettings, value: any) => {
        const newSettings = { ...settings, [key]: value };
        setSettings(newSettings);
        setTimeout(() => audioManager.refreshSettings(), 100);
    };

    if (isLoading) return <div className="h-screen flex items-center justify-center bg-slate-950"><Loader2 className="animate-spin text-primary h-12 w-12" /></div>;

    return (
        <div className="min-h-screen flex flex-col p-4 pb-24 relative overflow-hidden bg-cover bg-fixed" style={{ 
            backgroundImage: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95), rgba(30, 41, 59, 0.95)), url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M30 30L60 60H0L30 30Z\' fill-opacity=\'0.05\' fill=\'%23ffffff\'/%3E%3C/svg%3E")'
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
                            <DialogContent className="rounded-[2.5rem] w-[94vw] max-w-2xl bg-card p-0 overflow-hidden border-none shadow-2xl z-[200]">
                                <DialogHeader className="bg-primary p-8 text-white">
                                    <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter text-white">Puzzle Console</DialogTitle>
                                    <DialogDescription className="text-white/80 font-medium italic">Adjust audio and grid physics.</DialogDescription>
                                </DialogHeader>
                                <div className="p-8 space-y-8">
                                    {/* Game Specific Section */}
                                    <div className="space-y-6">
                                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Gameplay Physics</h4>
                                        
                                        <div className="space-y-3">
                                            <div className="flex items-center justify-between">
                                                <Label className="flex items-center gap-2 font-bold uppercase text-xs">
                                                    <Zap className="h-4 w-4 text-primary"/> 
                                                    Auto-Snap Tiles
                                                </Label>
                                                <Switch checked={snapAlignment} onCheckedChange={setSnapAlignment} />
                                            </div>
                                            <p className="text-[10px] text-muted-foreground italic leading-none pl-6">
                                                "Pieces lock instantly. Works for mouse or touch."
                                            </p>
                                        </div>

                                        <div className="space-y-3">
                                            <div className="space-y-2">
                                                <Label className="flex items-center gap-2 font-bold uppercase text-xs">
                                                    <Ghost className="h-4 w-4 text-primary"/>
                                                    Helpful Guide Image
                                                </Label>
                                                <Select value={ghostOverlay} onValueChange={setGhostOverlay}>
                                                    <SelectTrigger className="rounded-xl border-none bg-muted/40 shadow-inner h-11">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent className="rounded-xl">
                                                        <SelectItem value="0%">Turn Off Guide</SelectItem>
                                                        <SelectItem value="20%">Subtle Hint (20%)</SelectItem>
                                                        <SelectItem value="40%">Clear Target (40%)</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <p className="text-[10px] text-muted-foreground italic leading-none pl-6">
                                                "Shows a faint goal image behind the grid."
                                            </p>
                                        </div>
                                    </div>

                                    <div className="h-px bg-muted border-dashed border-t" />

                                    {/* Global Section */}
                                    <div className="space-y-6">
                                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">System Feedback</h4>
                                        
                                        <div className="space-y-3">
                                            <div className="flex items-center justify-between">
                                                <Label className="flex items-center gap-2 font-bold uppercase text-xs">
                                                    <Music className="h-4 w-4 text-primary"/> 
                                                    Background Music
                                                </Label>
                                                <Switch checked={settings.musicEnabled} onCheckedChange={(v) => updateSetting('musicEnabled', v)} />
                                            </div>
                                            <p className="text-[10px] text-muted-foreground italic leading-none pl-6">
                                                "Looping peaceful ecosystem audio tracks."
                                            </p>
                                        </div>

                                        <div className="space-y-3">
                                            <div className="flex items-center justify-between">
                                                <Label className="flex items-center gap-2 font-bold uppercase text-xs">
                                                    <Volume2 className="h-4 w-4 text-primary"/> 
                                                    Game Sound Effects
                                                </Label>
                                                <Switch checked={settings.soundEnabled} onCheckedChange={(v) => updateSetting('soundEnabled', v)} />
                                            </div>
                                            <p className="text-[10px] text-muted-foreground italic leading-none pl-6">
                                                "Audible feedback for taps and match alerts."
                                            </p>
                                        </div>

                                        <div className="space-y-3">
                                            <div className="flex items-center justify-between">
                                                <Label className="flex items-center gap-2 font-bold uppercase text-xs">
                                                    <Smartphone className="h-4 w-4 text-primary"/> 
                                                    Vibration Pulses
                                                </Label>
                                                <Switch checked={settings.hapticEnabled} onCheckedChange={(v) => updateSetting('hapticEnabled', v)} />
                                            </div>
                                            <p className="text-[10px] text-muted-foreground italic leading-none pl-6">
                                                "Physical touch feedback. (Phone hardware only)"
                                            </p>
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
                    <div className="bg-primary/10 p-6 rounded-[2.5rem] inline-block mb-4 border border-primary/20 backdrop-blur-md shadow-2xl">
                        <Puzzle className="h-16 w-16 text-primary animate-pulse" />
                    </div>
                    <h1 className="text-6xl font-black italic uppercase tracking-tighter text-white drop-shadow-lg leading-none">Swap Puzzle</h1>
                    <p className="text-white/60 uppercase tracking-[0.2em] text-xs font-bold">Grid Logic & Visual Speed</p>
                </div>

                <div className="space-y-8">
                    <div className="flex items-center justify-between px-4">
                        <h2 className="text-2xl font-black uppercase italic tracking-tighter text-white">Campaign Map</h2>
                        <div className="bg-primary/20 backdrop-blur-md border border-primary/30 px-4 py-1 rounded-full text-primary font-black text-[10px] uppercase tracking-widest">
                            Progress: {completedLevelIds.size} / 50
                        </div>
                    </div>

                    <ScrollArea className="w-full pb-4">
                        <div className="flex gap-6 px-4 py-8">
                            {puzzleImages.map((lvl) => (
                                <LevelCard 
                                    key={lvl.id} 
                                    lvl={lvl} 
                                    isLocked={lvl.id > lastUnlockedLevel}
                                    isCurrent={lvl.id === lastUnlockedLevel}
                                    isCompleted={completedLevelIds.has(lvl.id)}
                                    onPlay={() => {
                                        audioManager.playSFX('click');
                                        router.push(`/gaming/swap-puzzle/${lvl.id}`);
                                    }}
                                />
                            ))}
                        </div>
                        <ScrollBar orientation="horizontal" className="bg-white/5" />
                    </ScrollArea>
                </div>

                <div className="grid md:grid-cols-3 gap-6 pt-12">
                    <StatBox icon={<Trophy className="text-yellow-500" />} label="Puzzle Master" value={completedLevelIds.size === 50 ? "Unlocked" : "Lvl 50 Goal"} />
                    <StatBox icon={<Zap className="text-primary" />} label="Total XP" value={`${completedLevelIds.size * 500}`} />
                    <StatBox icon={<CheckCircle2 className="text-green-500" />} label="Accuracy" value={completedLevelIds.size > 0 ? "94%" : "0%"} />
                </div>
            </div>
        </div>
    );
}

function LevelCard({ lvl, isLocked, isCurrent, isCompleted, onPlay }: any) {
    return (
        <Card className={cn(
            "relative flex-shrink-0 w-48 h-64 flex flex-col items-center justify-center p-6 rounded-[2.5rem] transition-all border-4 overflow-hidden",
            isLocked ? "bg-black/40 grayscale opacity-40 border-transparent pointer-events-none" : 
            isCurrent ? "bg-primary/20 border-primary shadow-[0_0_40px_rgba(var(--primary),0.3)] scale-110 z-20" :
            isCompleted ? "bg-green-500/10 border-green-500/40" : "bg-white/5 border-white/10 shadow-xl"
        )}>
            {isCompleted && <CheckCircle2 className="absolute top-4 right-4 h-6 w-6 text-green-400 z-30" />}
            {isLocked && <Lock className="h-10 w-10 text-white/20 mb-2 z-30" />}
            
            <div className="absolute inset-0 z-0">
                <img src={lvl.imageUrl} alt="Puzzle background preview" className="w-full h-full object-cover opacity-20" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent" />
            </div>

            <div className="relative z-10 flex flex-col items-center">
                <span className="text-5xl font-black italic uppercase tracking-tighter mb-1 text-white">{lvl.id}</span>
                <p className="text-[10px] font-black uppercase tracking-widest text-white/60 mb-6">{lvl.mechanic === 'swap' ? 'Swap Tier' : 'Rotate Tier'}</p>
                
                <Button 
                    size="sm" 
                    disabled={isLocked}
                    onClick={onPlay}
                    className={cn(
                        "w-full rounded-xl font-black uppercase tracking-tighter text-[10px] h-10",
                        isCurrent ? "bg-primary text-white shadow-lg animate-pulse" :
                        !isLocked && !isCompleted ? "bg-white text-slate-900 shadow-lg" : "bg-white/10 text-white/40"
                    )}
                >
                    {isLocked ? "Locked" : (isCurrent ? "Enter Level" : (isCompleted ? "Replay" : "Start"))}
                </Button>
            </div>
        </Card>
    );
}

function StatBox({ icon, label, value }: any) {
    return (
        <div className="bg-white/5 backdrop-blur-md rounded-[2rem] p-6 border border-white/10 flex flex-col items-center gap-2">
            <div className="h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center mb-1">
                {icon}
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">{label}</p>
            <p className="text-2xl font-black text-white italic tracking-tighter">{value}</p>
        </div>
    );
}

function InstructionsModal() {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full bg-white/10 h-10 w-10 text-white"><HelpCircle className="h-5 w-5" /></Button>
            </DialogTrigger>
            <DialogContent className="rounded-[2.5rem] w-[94vw] max-w-2xl border-none shadow-2xl p-0 overflow-hidden bg-slate-950 text-white z-[200]">
                <DialogHeader className="bg-primary p-8 text-white text-center">
                    <Puzzle className="h-12 w-12 mx-auto mb-2" />
                    <DialogTitle className="text-4xl font-black italic uppercase tracking-tighter text-white">How to Play</DialogTitle>
                    <DialogDescription className="text-white/80 font-medium italic">Master the visual grid with these brief steps.</DialogDescription>
                </DialogHeader>
                <div className="p-8 space-y-6">
                    <div className="space-y-4">
                        <ul className="space-y-4">
                            <li className="flex items-start gap-3">
                                <div className="h-10 w-10 rounded-2xl bg-primary/20 flex items-center justify-center shrink-0">
                                    <ArrowRightLeft className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                    <p className="text-sm font-black uppercase italic">Swap Mode (1-25)</p>
                                    <p className="text-[11px] text-white/60">Tap two tiles to <span className="font-bold text-primary">switch</span> their positions.</p>
                                </div>
                            </li>
                            <li className="flex items-start gap-3">
                                <div className="h-10 w-10 rounded-2xl bg-primary/20 flex items-center justify-center shrink-0">
                                    <RotateCw className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                    <p className="text-sm font-black uppercase italic">Rotate Mode (26-50)</p>
                                    <p className="text-[11px] text-white/60">Tap a single tile to <span className="font-bold text-primary">rotate</span> it 90 degrees.</p>
                                </div>
                            </li>
                            <li className="flex items-start gap-3">
                                <div className="h-10 w-10 rounded-2xl bg-primary/20 flex items-center justify-center shrink-0">
                                    <Check className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                    <p className="text-sm font-black uppercase italic">Goal</p>
                                    <p className="text-[11px] text-white/60">Rebuild the image before the <span className="font-bold text-primary">timer</span> hits zero.</p>
                                </div>
                            </li>
                        </ul>
                    </div>

                    <div className="bg-blue-500/10 p-5 rounded-2xl border border-blue-500/20 flex items-start gap-3">
                        <Trophy className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
                        <p className="text-xs font-bold text-blue-100 italic leading-relaxed">
                            Pro Tip: Use the 'Eye' icon to preview the reference image anytime! 🏆
                        </p>
                    </div>
                </div>
                <DialogFooter className="p-8 pt-0">
                    <DialogClose asChild>
                        <Button className="w-full h-14 rounded-2xl uppercase font-black tracking-widest bg-primary hover:bg-primary/90 text-white">Understood</Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
