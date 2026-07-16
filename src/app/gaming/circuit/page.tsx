'use client';

import React, { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
    Zap, 
    Trophy, 
    Lock, 
    ArrowLeft, 
    Users, 
    Loader2, 
    RotateCw, 
    CheckCircle2, 
    Settings2, 
    HelpCircle,
    Music,
    Volume2,
    Vibrate,
    Activity,
    Cpu
} from 'lucide-react';
import { cn } from '@/lib/utils';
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

export default function CircuitLobbyPage() {
    const { user, firestore } = useFirebase();
    const router = useRouter();
    const [settings, setSettings] = useLocalStorage<GameSettings>('gameSettings', DEFAULT_SETTINGS);

    // Unique Circuit Settings
    const [fluxGlow, setFluxGlow] = useLocalStorage<boolean>('circuit_fluxGlow', true);
    const [complexity, setComplexity] = useLocalStorage<string>('circuit_complexity', 'Standard');

    const statsRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return doc(firestore, 'users', user.uid, 'gameStats', 'circuit');
    }, [user, firestore]);

    const { data: stats, isLoading } = useDoc<any>(statsRef);
    const unlockedLevel = stats?.maxLevel || 1;

    const levels = Array.from({ length: 20 }, (_, i) => i + 1);

    const updateSetting = (key: keyof GameSettings, value: any) => {
        const newSettings = { ...settings, [key]: value };
        setSettings(newSettings);
        setTimeout(() => audioManager.refreshSettings(), 100);
    };

    if (isLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;

    return (
        <div className="min-h-screen flex flex-col p-4 pb-24 relative overflow-hidden bg-cover bg-fixed" style={{ 
            backgroundImage: 'linear-gradient(135deg, rgba(13, 148, 136, 0.95), rgba(15, 118, 110, 0.95)), url("data:image/svg+xml,%3Csvg width=\'40\' height=\'40\' viewBox=\'0 0 40 40\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M0 0h40v2H0V0zm0 2h2v38H0V2zm38 0h2v38h-2V2zM2 38h38v2H2v-2z\' fill=\'%23ffffff\' fill-opacity=\'0.08\'/%3E%3C/svg%3E")'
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
                            <DialogContent className="rounded-[2.5rem] max-w-lg bg-card p-0 overflow-hidden border-none shadow-2xl">
                                <DialogHeader className="bg-teal-600 p-8 text-white">
                                    <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter">Circuit Console</DialogTitle>
                                    <DialogDescription className="text-teal-100 font-medium">Fine-tune your engineering environment.</DialogDescription>
                                </DialogHeader>
                                <div className="p-8 space-y-8">
                                    {/* Game Specific Section */}
                                    <div className="space-y-4">
                                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-teal-600">Hardware Logic</h4>
                                        <div className="flex items-center justify-between">
                                            <Label className="flex items-center gap-2 font-bold uppercase text-xs"><Zap className="h-4 w-4 text-teal-600"/> Energy Flux Glow</Label>
                                            <Switch checked={fluxGlow} onCheckedChange={setFluxGlow} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs font-bold uppercase opacity-60">System Complexity</Label>
                                            <Select value={complexity} onValueChange={setComplexity}>
                                                <SelectTrigger className="rounded-xl border-none bg-muted/40 shadow-inner">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent className="rounded-xl">
                                                    <SelectItem value="Simplified">Simplified (Basic Nodes)</SelectItem>
                                                    <SelectItem value="Standard">Standard Grids</SelectItem>
                                                    <SelectItem value="Advanced">Advanced Multi-Sync</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    <div className="h-px bg-muted border-dashed border-t" />

                                    {/* Global Section */}
                                    <div className="space-y-4">
                                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-teal-600">Neural Sync</h4>
                                        <div className="flex items-center justify-between">
                                            <Label className="flex items-center gap-2 font-bold uppercase text-xs"><Music className="h-4 w-4 text-teal-600"/> Background BGM</Label>
                                            <Switch checked={settings.musicEnabled} onCheckedChange={(v) => updateSetting('musicEnabled', v)} />
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <Label className="flex items-center gap-2 font-bold uppercase text-xs"><Volume2 className="h-4 w-4 text-teal-600"/> Rotation SFX</Label>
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

                <div className="text-center mb-12">
                    <div className="bg-white/10 p-4 rounded-full inline-block mb-4 border border-white/20">
                        <Zap className="h-12 w-12 text-white animate-pulse" />
                    </div>
                    <h1 className="text-4xl font-headline font-bold text-white mb-2 uppercase tracking-tighter italic">Circuit Connect</h1>
                    <p className="text-white/60 font-bold uppercase tracking-widest text-xs">Restore Grid Efficiency</p>
                </div>

                <div className="max-w-2xl mx-auto">
                    <Card className="border-white/20 bg-white/10 backdrop-blur-md text-white rounded-[2rem]">
                        <CardHeader>
                            <CardTitle className="font-black italic uppercase tracking-tighter">Solo Journey</CardTitle>
                            <CardDescription className="text-white/60">20 levels of increasing engineering challenges.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-5 sm:grid-cols-6 gap-3">
                                {levels.map(lvl => {
                                    const isLocked = lvl > unlockedLevel;
                                    const isCurrent = lvl === unlockedLevel;
                                    const isCompleted = lvl < unlockedLevel;
                                    return (
                                        <button
                                            key={lvl}
                                            disabled={isLocked}
                                            onClick={() => {
                                                audioManager.playSFX('click');
                                                router.push(`/gaming/circuit/${lvl}`);
                                            }}
                                            className={cn(
                                                "h-14 rounded-2xl font-black transition-all border-4 flex items-center justify-center relative overflow-hidden",
                                                isLocked ? "bg-black/20 border-transparent opacity-20 cursor-not-allowed pointer-events-none" : 
                                                isCurrent ? "bg-white text-teal-900 border-orange-500 scale-105 shadow-xl animate-in zoom-in" :
                                                "bg-green-500/20 border-green-500/40 text-green-400"
                                            )}
                                        >
                                            {isLocked ? <Lock className="h-4 w-4" /> : lvl}
                                            {isCompleted && <CheckCircle2 className="absolute top-1 right-1 h-3 w-3" />}
                                            {isCurrent && <div className="absolute inset-0 border-2 border-orange-400/50 animate-pulse rounded-2xl" />}
                                        </button>
                                    );
                                })}
                            </div>
                        </CardContent>
                    </Card>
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
            <DialogContent className="rounded-[2.5rem] max-w-lg border-none shadow-2xl p-0 overflow-hidden bg-background">
                <DialogHeader className="bg-teal-600 p-6 text-white text-center">
                    <Zap className="h-10 w-10 mx-auto mb-2" />
                    <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter">How to Play</DialogTitle>
                    <DialogDescription className="text-white/80 font-medium italic">Guide to restoring grid efficiency and power flow.</DialogDescription>
                </DialogHeader>
                <div className="p-8 space-y-6">
                    <div className="space-y-4">
                        <p className="text-sm font-bold uppercase tracking-widest text-teal-600">Simple Instructions:</p>
                        <ul className="space-y-3">
                            <li className="flex items-start gap-3">
                                <span className="h-5 w-5 rounded-full bg-teal-100 text-teal-600 flex items-center justify-center text-[10px] font-black shrink-0">1</span>
                                <p className="text-sm font-medium">Find the <span className="font-bold text-teal-600">Power Source</span> (the glowing box).</p>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="h-5 w-5 rounded-full bg-teal-100 text-teal-600 flex items-center justify-center text-[10px] font-black shrink-0">2</span>
                                <p className="text-sm font-medium">Tap each wire piece on the grid to <span className="font-bold text-teal-600">rotate</span> it 90 degrees.</p>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="h-5 w-5 rounded-full bg-teal-100 text-teal-600 flex items-center justify-center text-[10px] font-black shrink-0">3</span>
                                <p className="text-sm font-medium">Connect all wires until the power flows from the source to the <span className="font-bold text-teal-600">Circular Sink</span>.</p>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="h-5 w-5 rounded-full bg-teal-100 text-teal-600 flex items-center justify-center text-[10px] font-black shrink-0">4</span>
                                <p className="text-sm font-medium">When the sink turns <span className="font-bold text-teal-600">bright orange</span>, you win the level!</p>
                            </li>
                        </ul>
                    </div>

                    <div className="bg-teal-50 p-4 rounded-2xl border border-teal-100 flex items-start gap-3">
                        <CheckCircle2 className="h-5 w-5 text-teal-600 shrink-0 mt-0.5" />
                        <p className="text-xs font-bold text-teal-900 italic">Goal: Restore power to the entire system within the time limit. ⚡🏆</p>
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
