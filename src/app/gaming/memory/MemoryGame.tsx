'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { 
    Brain, 
    HelpCircle, 
    Trophy, 
    Zap, 
    Timer, 
    Star, 
    CheckCircle2, 
    Lock, 
    ArrowLeft, 
    Settings2, 
    Check, 
    AlertTriangle,
    Volume2,
    Vibrate,
    Music,
    Activity,
    Eye
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription, DialogClose } from '@/components/ui/dialog';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, serverTimestamp, setDoc, Timestamp } from 'firebase/firestore';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LEVEL_CONFIGS } from '@/lib/level-config';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { audioManager, type GameSettings } from '@/lib/audio-manager';
import { GameLoading } from '@/components/game-loading';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

type GamePhase = 'lobby' | 'reveal' | 'recall' | 'success' | 'failure';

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

export default function MemoryGame() {
    const router = useRouter();
    const { user, firestore } = useFirebase();
    const [settings, setSettings] = useLocalStorage<GameSettings>('gameSettings', DEFAULT_SETTINGS);

    // Unique Memory Settings
    const [pulseIntensity, setPulseIntensity] = useLocalStorage<string>('memory_pulse', 'Normal');
    const [persistence, setPersistence] = useLocalStorage<boolean>('memory_persistence', false);

    const progressRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, 'users', user.uid, 'gameProgress', 'patternRecall', 'soleLevels');
    }, [user, firestore]);
    const { data: progressData } = useCollection(progressRef);
    const completedLevelIds = useMemo(() => new Set(progressData?.map(p => parseInt(p.id)) || []), [progressData]);
    const lastUnlockedLevel = useMemo(() => {
        let max = 1;
        completedLevelIds.forEach(id => { if (id + 1 > max) max = id + 1; });
        return Math.min(max, 30);
    }, [completedLevelIds]);

    const [phase, setPhase] = useState<GamePhase>('lobby');
    const [isLoading, setIsLoading] = useState(false);
    const [currentLevel, setCurrentLevel] = useState<number>(1);
    const [pattern, setPattern] = useState<number[]>([]);
    const [activeTile, setActiveTile] = useState<number | null>(null);
    const [userInput, setUserSequence] = useState<number[]>([]);
    const [timeLeft, setTimeLeft] = useState(0);
    const [revealCountdown, setRevealCountdown] = useState(0);
    const [isError, setIsError] = useState(false);

    const config = useMemo(() => LEVEL_CONFIGS['memory'].find(l => l.id === currentLevel)!, [currentLevel]);

    const updateSetting = (key: keyof GameSettings, value: any) => {
        const newSettings = { ...settings, [key]: value };
        setSettings(newSettings);
        setTimeout(() => audioManager.refreshSettings(), 100);
    };

    const startLevel = (lvlId: number) => {
        audioManager.playSFX('click');
        setIsLoading(true);

        setTimeout(() => {
            let pLength = 5;
            if (lvlId <= 10) pLength = 5 + Math.floor((lvlId - 1) / 5); 
            else if (lvlId <= 20) pLength = 8 + Math.floor((lvlId - 11) / 2);
            else pLength = 13 + (lvlId - 21);
            
            const newPattern = Array.from({ length: pLength }, () => Math.floor(Math.random() * 16) + 1);
            
            setCurrentLevel(lvlId);
            setPattern(newPattern);
            setUserSequence([]);
            setRevealCountdown(3);
            setPhase('reveal');
            setIsError(false);
            setIsLoading(false);
            audioManager.playBGM('energetic');
        }, 800);
    };

    useEffect(() => {
        if (phase !== 'reveal' || revealCountdown <= 0) return;
        const timer = setInterval(() => setRevealCountdown(prev => prev - 1), 1000);
        return () => clearInterval(timer);
    }, [phase, revealCountdown]);

    useEffect(() => {
        if (phase === 'reveal' && revealCountdown === 0) {
            let i = 0;
            const flashSpeed = config.settings.flashSpeed * 0.8;
            const interval = setInterval(() => {
                if (i < pattern.length) {
                    setActiveTile(pattern[i]);
                    audioManager.playSFX('flip');
                    setTimeout(() => setActiveTile(null), flashSpeed * 0.6);
                    i++;
                } else {
                    clearInterval(interval);
                    setPhase('recall');
                    setTimeLeft(config.settings.recallTime);
                }
            }, flashSpeed);
            return () => clearInterval(interval);
        }
    }, [phase, revealCountdown, pattern, config]);

    useEffect(() => {
        if (phase !== 'recall' || timeLeft <= 0) return;
        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    setPhase('failure');
                    audioManager.playSFX('error');
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [phase, timeLeft]);

    const handleTileClick = async (tileId: number) => {
        if (phase !== 'recall' || isError) return;

        const expectedTile = pattern[userInput.length];
        if (tileId === expectedTile) {
            const nextSequence = [...userInput, tileId];
            setUserSequence(nextSequence);
            audioManager.playSFX('pop');
            audioManager.vibrate(40);
            
            if (nextSequence.length === pattern.length) {
                setPhase('success');
                audioManager.playSFX('victory');
                
                if (user && firestore) {
                    await setDoc(doc(firestore, 'users', user.uid, 'gameProgress', 'patternRecall', 'soleLevels', currentLevel.toString()), {
                        completed: true,
                        bestTime: config.settings.recallTime - timeLeft,
                        timestamp: serverTimestamp()
                    });
                }
            }
        } else {
            setIsError(true);
            audioManager.playSFX('error');
            setTimeout(() => {
                setUserSequence([]);
                setIsError(false);
                setPhase('failure');
            }, 300);
        }
    };

    if (isLoading) return <div className="h-full flex items-center justify-center bg-background"><Loader2 className="animate-spin text-primary opacity-20" /></div>;

    if (phase === 'lobby') {
        return (
            <div className="min-h-screen flex flex-col p-4 pb-24 relative overflow-hidden bg-cover bg-fixed" style={{ 
                backgroundImage: 'linear-gradient(135deg, rgba(30, 58, 138, 0.95), rgba(88, 28, 135, 0.95)), url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M30 0l25.98 15v30L30 60 4.02 45V15z\' fill-opacity=\'0.1\' fill=\'%23ffffff\' fill-rule=\'evenodd\'/%3E%3C/svg%3E")'
            }}>
                <div className="container max-w-5xl mx-auto py-12 text-center space-y-12 z-10">
                    <div className="flex items-center justify-between">
                        <Button variant="ghost" onClick={() => router.push('/gaming')} className="rounded-full text-white hover:bg-white/10">
                            <ArrowLeft className="mr-2 h-4 w-4" /> Hub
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
                                    <DialogHeader className="bg-blue-600 p-8 text-white">
                                        <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter text-white">Recall Console</DialogTitle>
                                        <DialogDescription className="text-blue-100 font-medium italic">Adjust audio and neural feedback nodes.</DialogDescription>
                                    </DialogHeader>
                                    <div className="p-8 space-y-8">
                                        {/* Game Specific Section */}
                                        <div className="space-y-4">
                                            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600">Neural Configuration</h4>
                                            <div className="flex items-center justify-between">
                                                <Label className="flex items-center gap-2 font-bold uppercase text-xs"><Zap className="h-4 w-4 text-blue-600"/> Sequence Persistence</Label>
                                                <Switch checked={persistence} onCheckedChange={setPersistence} />
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-xs font-bold uppercase opacity-60">Pulse Intensity</Label>
                                                <Select value={pulseIntensity} onValueChange={setPulseIntensity}>
                                                    <SelectTrigger className="rounded-xl border-none bg-muted/40 shadow-inner">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent className="rounded-xl">
                                                        <SelectItem value="Subtle">Subtle Glow</SelectItem>
                                                        <SelectItem value="Normal">Normal Pulse</SelectItem>
                                                        <SelectItem value="Vivid">High Contrast</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>

                                        <div className="h-px bg-muted border-dashed border-t" />

                                        {/* Global Section */}
                                        <div className="space-y-4">
                                            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600">Transmission Nodes</h4>
                                            <div className="flex items-center justify-between">
                                                <Label className="flex items-center gap-2 font-bold uppercase text-xs"><Music className="h-4 w-4 text-blue-600"/> Background BGM</Label>
                                                <Switch checked={settings.musicEnabled} onCheckedChange={(v) => updateSetting('musicEnabled', v)} />
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <Label className="flex items-center gap-2 font-bold uppercase text-xs"><Volume2 className="h-4 w-4 text-blue-600"/> Tap Feedback</Label>
                                                <Switch checked={settings.soundEnabled} onCheckedChange={(v) => updateSetting('soundEnabled', v)} />
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <Label className="flex items-center gap-2 font-bold uppercase text-xs"><Vibrate className="h-4 w-4 text-blue-600"/> Haptic Pulse</Label>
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
                        <div className="bg-white/10 p-6 rounded-3xl inline-block mb-4 border border-white/20 backdrop-blur-md">
                            <Brain className="h-16 w-16 text-white animate-pulse" />
                        </div>
                        <h1 className="text-6xl font-black italic uppercase tracking-tighter text-white drop-shadow-lg">Recall Race</h1>
                        <p className="text-white/60 font-bold uppercase tracking-widest text-xs">High-Speed Sequence Mastery</p>
                    </div>

                    <div className="space-y-8">
                        <div className="text-center">
                            <h2 className="text-2xl font-black uppercase italic tracking-tighter text-white">Campaign Map</h2>
                            <p className="text-[10px] font-black uppercase tracking-widest text-white/40">Progression: {completedLevelIds.size} / 30</p>
                        </div>

                        <div className="hidden md:grid grid-cols-5 gap-6 pt-8">
                            {LEVEL_CONFIGS['memory'].map((lvl) => (
                                <LevelCard 
                                    key={lvl.id} 
                                    lvl={lvl} 
                                    isLocked={lvl.id > lastUnlockedLevel}
                                    isCurrent={lvl.id === lastUnlockedLevel}
                                    isCompleted={completedLevelIds.has(lvl.id)}
                                    onPlay={() => startLevel(lvl.id)}
                                />
                            ))}
                        </div>

                        <div className="md:hidden">
                            <ScrollArea className="w-full pb-4">
                                <div className="flex gap-4 px-4">
                                    {LEVEL_CONFIGS['memory'].map((lvl) => (
                                        <LevelCard 
                                            key={lvl.id} 
                                            lvl={lvl} 
                                            isLocked={lvl.id > lastUnlockedLevel}
                                            isCurrent={lvl.id === lastUnlockedLevel}
                                            isCompleted={completedLevelIds.has(lvl.id)}
                                            onPlay={() => startLevel(lvl.id)}
                                        />
                                    ))}
                                </div>
                                <ScrollBar orientation="horizontal" />
                            </ScrollArea>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-950 relative overflow-hidden bg-cover bg-fixed" style={{ 
            backgroundImage: 'linear-gradient(135deg, rgba(30, 58, 138, 0.95), rgba(88, 28, 135, 0.95)), url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M30 0l25.98 15v30L30 60 4.02 45V15z\' fill-opacity=\'0.1\' fill=\'%23ffffff\' fill-rule=\'evenodd\'/%3E%3C/svg%3E")'
        }}>
            <div className="max-w-md w-full space-y-8 z-10">
                <div className="text-center space-y-2">
                    <h2 className="text-white text-3xl font-black italic uppercase tracking-tighter">Race Level {currentLevel}</h2>
                    {phase === 'reveal' && <p className="text-primary font-bold animate-pulse uppercase text-xs tracking-widest">Watch the Sequence</p>}
                    {phase === 'recall' && (
                        <div className="flex flex-col items-center gap-2">
                            <p className="text-green-400 font-bold uppercase tracking-widest text-sm">Action: {userInput.length}/{pattern.length}</p>
                            <div className="flex items-center gap-2 bg-black/40 px-4 py-1 rounded-full border border-white/10">
                                <Timer className={cn("h-4 w-4", timeLeft < 3 ? "text-red-500 animate-pulse" : "text-white")} />
                                <span className={cn("font-mono font-bold", timeLeft < 3 ? "text-red-500" : "text-white")}>{timeLeft}s</span>
                            </div>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-4 gap-3 p-4 bg-black/40 rounded-[2rem] border border-white/10 shadow-2xl backdrop-blur-md aspect-square">
                    {Array.from({ length: 16 }, (_, i) => i + 1).map(id => {
                        const isFlashed = activeTile === id;
                        const isCorrect = userInput.includes(id);
                        const isWrong = isError && phase === 'recall';
                        
                        return (
                            <button
                                key={id}
                                disabled={phase !== 'recall'}
                                onClick={() => handleTileClick(id)}
                                className={cn(
                                    "aspect-square rounded-2xl flex items-center justify-center text-xs font-black transition-all duration-150 relative overflow-hidden border-2",
                                    isFlashed ? "bg-blue-500 border-blue-400 scale-110 z-20" : 
                                    isCorrect ? "bg-green-500 border-green-400 text-white" :
                                    isWrong ? "bg-red-500 border-red-400" :
                                    "bg-white/5 border-white/5 text-white/20 hover:bg-white/10"
                                )}
                            >
                                {isCorrect ? <Check className="h-6 w-6" /> : id}
                            </button>
                        );
                    })}
                </div>

                <div className="text-center">
                    <Button variant="ghost" onClick={() => { audioManager.stopBGM(); setPhase('lobby'); }} className="text-white/40 hover:text-white text-xs uppercase font-black tracking-widest">Abandon Mission</Button>
                </div>
            </div>

            {(phase === 'success' || phase === 'failure') && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-6">
                    <Card className="max-w-sm w-full bg-background border-4 p-8 text-center space-y-6 rounded-[2.5rem] shadow-2xl animate-in zoom-in-95">
                        {phase === 'success' ? (
                            <>
                                <Trophy className="h-20 w-20 mx-auto text-yellow-500 animate-bounce" />
                                <h2 className="text-5xl font-black italic uppercase tracking-tighter text-primary leading-none">RANK UP!</h2>
                                <Button className="w-full h-14 rounded-2xl text-lg font-black uppercase" onClick={() => startLevel(currentLevel + 1)}>Next Tier</Button>
                            </>
                        ) : (
                            <>
                                <AlertTriangle className="h-20 w-20 mx-auto text-red-500" />
                                <h2 className="text-4xl font-black italic uppercase tracking-tighter text-red-500">FAILED</h2>
                                <Button className="w-full h-14 rounded-2xl text-lg font-black uppercase" onClick={() => startLevel(currentLevel)}>Restart Race</Button>
                            </>
                        )}
                        <Button variant="ghost" className="w-full" onClick={() => { setPhase('lobby'); audioManager.stopBGM(); }}>Back to Hub</Button>
                    </Card>
                </div>
            )}
        </div>
    );
}

function LevelCard({ lvl, isLocked, isCurrent, isCompleted, onPlay }: any) {
    return (
        <Card className={cn(
            "relative w-40 h-48 md:w-full md:h-auto flex flex-col items-center justify-center p-6 rounded-[2rem] transition-all border-4",
            isLocked ? "bg-black/20 grayscale opacity-40 border-transparent pointer-events-none" : 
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
                    !isLocked && !isCompleted ? "bg-white text-blue-900 shadow-lg" : "bg-white/5 text-white/40"
                )}
            >
                {isLocked ? "Locked" : (isCurrent ? "Enter Race" : (isCompleted ? "Replay" : "Start"))}
            </Button>
        </Card>
    );
}

function InstructionsModal() {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full bg-white/10 h-10 w-10 text-white"><HelpCircle className="h-5 w-5" /></Button>
            </DialogTrigger>
            <DialogContent className="rounded-[2.5rem] w-[94vw] max-w-2xl border-none shadow-2xl p-0 overflow-hidden bg-background text-foreground">
                <DialogHeader className="bg-blue-600 p-6 text-white text-center">
                    <Brain className="h-10 w-10 mx-auto mb-2" />
                    <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter text-white">How to Play</DialogTitle>
                    <DialogDescription className="text-white/80 font-medium italic">Master the Recall Race with these brief steps.</DialogDescription>
                </DialogHeader>
                <div className="p-8 space-y-6">
                    <div className="space-y-4">
                        <ul className="space-y-3">
                            <li className="flex items-start gap-3">
                                <span className="h-5 w-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-[10px] font-black shrink-0">1</span>
                                <p className="text-sm font-medium">Observe the <span className="font-bold text-blue-600">Blue Sequence</span> of flashes.</p>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="h-5 w-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-[10px] font-black shrink-0">2</span>
                                <p className="text-sm font-medium">Memorize the <span className="font-bold text-blue-600">exact order</span> of tiles.</p>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="h-5 w-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-[10px] font-black shrink-0">3</span>
                                <p className="text-sm font-medium">Tap the tiles in the <span className="font-bold text-blue-600">same sequence</span>.</p>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="h-5 w-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-[10px] font-black shrink-0">4</span>
                                <p className="text-sm font-medium">Goal: Reach the <span className="font-bold text-blue-600">highest round</span> without a mistake.</p>
                            </li>
                        </ul>
                    </div>

                    <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 flex items-start gap-3">
                        <Zap className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
                        <p className="text-xs font-bold text-blue-900 italic">Pro Tip: The sequence gets faster as you level up. Stay focused! 🧠⚡</p>
                    </div>
                </div>
                <DialogFooter className="p-6 pt-0">
                    <DialogClose asChild>
                        <Button className="w-full rounded-xl uppercase font-black tracking-tighter bg-blue-600 text-white">Understood</Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
