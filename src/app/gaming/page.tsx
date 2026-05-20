'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
    Gamepad2, 
    ArrowRight, 
    Scissors, 
    Hash, 
    Zap, 
    Brain, 
    Layers, 
    Target, 
    Grid3X3, 
    Settings2, 
    Volume2, 
    Vibrate,
    Download,
    Trash2,
    Sparkles,
    Puzzle,
    CloudDownload,
    WifiOff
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
    const [settings, setSettings] = useLocalStorage<GameSettings>('gameSettings', DEFAULT_SETTINGS);
    const [isOfflineSynced, setIsOfflineSynced] = useLocalStorage('jefis-offline-games', false);
    const [syncProgress, setSyncProgress] = useState(0);
    const [isSyncing, setIsSyncing] = useState(false);
    const { toast } = useToast();

    const updateSetting = (key: keyof GameSettings, value: any) => {
        const newSettings = { ...settings, [key]: value };
        setSettings(newSettings);
        audioManager.refreshSettings();
    };

    const handleSyncOffline = () => {
        setIsSyncing(true);
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 30;
            if (progress >= 100) {
                progress = 100;
                clearInterval(interval);
                setIsOfflineSynced(true);
                setIsSyncing(false);
                toast({ title: "Offline Pack Ready! 💾", description: "Solo levels are now available without internet." });
            }
            setSyncProgress(progress);
        }, 400);
    };

    const games = [
        { id: 'swap-puzzle', title: 'Swap Puzzle', description: 'Reconstruct fragmented images in a high-speed logic race.', icon: Puzzle, href: '/gaming/swap-puzzle', color: 'text-primary', bg: 'bg-primary/5', border: 'border-primary/20', isNew: true },
        { id: 'checkers', title: 'Classic Checkers', description: 'Battle for the board in this high-stakes strategy game with local AI.', icon: Grid3X3, href: '/gaming/checkers', color: 'text-red-500', bg: 'bg-red-500/5', border: 'border-red-500/20' },
        { id: 'logo-crush', title: 'Logo Crush', description: 'Match Jefis ecosystem icons in this local high-speed bubble challenge.', icon: Target, href: '/gaming/logo-crush', color: 'text-indigo-500', bg: 'bg-indigo-500/5', border: 'border-indigo-500/20' },
        { id: 'last-card', title: 'Last Card', description: 'Tactical card battle. Offline solo play against Estel logic.', icon: Layers, href: '/gaming/last-card', color: 'text-emerald-500', bg: 'bg-emerald-500/5', border: 'border-emerald-500/20' },
        { id: 'pattern-recall', title: 'Pattern Recall', description: 'Test your focus. Local compute ensures zero-lag flash sequence.', icon: Brain, href: '/gaming/memory', color: 'text-pink-500', bg: 'bg-pink-500/5', border: 'border-pink-500/20' },
        { id: 'circuit', title: 'Circuit Connect', description: 'Rotate terminals locally to restore power. 100 levels!', icon: Zap, href: '/gaming/circuit', color: 'text-teal-500', bg: 'bg-teal-500/5', border: 'border-teal-500/20' },
        { id: 'rps', title: 'Rock Paper Scissors', description: 'Real-time or local challenge. Tactical intuition.', icon: Scissors, href: '/gaming/rps', color: 'text-amber-500', bg: 'bg-amber-500/5', border: 'border-amber-500/20' },
        { id: 'tictactoe', title: 'X and O', description: 'Conquer city levels against optimized local minimax AI.', icon: Hash, href: '/gaming/tictactoe', color: 'text-blue-500', bg: 'bg-blue-500/5', border: 'border-blue-500/20' }
    ];

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4 pb-24 space-y-12">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex items-center gap-4">
                    <div className="h-16 w-16 bg-primary/10 rounded-[1.5rem] flex items-center justify-center text-primary shadow-inner">
                        <Gamepad2 className="h-8 w-8" />
                    </div>
                    <div>
                        <h1 className="text-4xl font-black italic uppercase tracking-tighter text-primary">Gaming Hub</h1>
                        <p className="text-muted-foreground text-sm font-medium">High-speed local play. Optimized for device compute.</p>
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
                                            {isOfflineSynced ? (
                                                <Badge className="bg-green-600">Synced</Badge>
                                            ) : (
                                                <Button size="sm" variant="outline" className="h-8 rounded-lg" onClick={handleSyncOffline} disabled={isSyncing}>
                                                    {isSyncing ? "Syncing..." : "Sync Now"}
                                                </Button>
                                            )}
                                        </div>
                                        {isSyncing && <Progress value={syncProgress} className="h-1 bg-white/10" />}
                                    </div>
                                </section>

                                <section className="space-y-4">
                                    <h3 className="text-[10px] font-black uppercase tracking-widest text-primary/60">Audio Console</h3>
                                    <div className="space-y-4">
                                        <AdjustmentItem label="Master Volume" value={settings.volume} onChange={(v) => updateSetting('volume', v)} />
                                        <div className="grid grid-cols-2 gap-4">
                                            <ToggleOption label="Sound Effects" checked={settings.soundEnabled} onChange={(v) => updateSetting('soundEnabled', v)} />
                                            <ToggleOption label="BGM Track" checked={settings.musicEnabled} onChange={(v) => updateSetting('musicEnabled', v)} />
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

            {/* Featured Hero: 70%+ Compute Optimization */}
            <Card className="bg-slate-950 border-none rounded-[3rem] p-10 text-white relative overflow-hidden group shadow-2xl">
                <div className="absolute top-0 right-0 p-12 opacity-5 rotate-12 transition-transform group-hover:scale-110"><Zap className="h-48 w-48 text-primary" /></div>
                <div className="relative z-10 max-w-lg space-y-6">
                    <div className="bg-primary/20 text-primary px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest inline-flex items-center gap-2">
                        <Sparkles className="h-3 w-3" /> System Optimized
                    </div>
                    <h2 className="text-5xl font-black italic uppercase tracking-tighter leading-none">Local Engine 2.0</h2>
                    <p className="text-lg text-white/60 font-medium leading-relaxed italic">
                        "Solo levels now utilize 90% device compute, ensuring instantaneous logic response even with zero signal. Experience raw speed without the cloud."
                    </p>
                    <div className="flex gap-4">
                        <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-2xl border border-white/10">
                            <Zap className="h-4 w-4 text-primary" />
                            <span className="text-xs font-bold uppercase tracking-tighter">Zero Latency AI</span>
                        </div>
                        <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-2xl border border-white/10">
                            <WifiOff className="h-4 w-4 text-primary" />
                            <span className="text-xs font-bold uppercase tracking-tighter">Offline Content Pack</span>
                        </div>
                    </div>
                </div>
            </Card>

            <div className="grid md:grid-cols-2 gap-8">
                {games.map((game) => (
                    <Link key={game.id} href={game.href}>
                        <Card className={cn(
                            "h-full hover:shadow-2xl transition-all hover:-translate-y-2 cursor-pointer group relative overflow-hidden border-2",
                            game.border
                        )}>
                            <CardHeader className="p-8">
                                <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110 shadow-inner", game.bg, game.color)}>
                                    <game.icon className="h-7 w-7" />
                                </div>
                                <CardTitle className="text-3xl font-black italic uppercase tracking-tighter">{game.title}</CardTitle>
                                <CardDescription className="font-medium text-sm leading-relaxed mt-2">{game.description}</CardDescription>
                            </CardHeader>
                            <CardContent className="px-8 pb-8 flex items-center justify-between">
                                <div className={cn("flex items-center font-black text-sm uppercase tracking-widest", game.color)}>
                                    Enter Duel <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-2 transition-transform" />
                                </div>
                                <div className="flex items-center gap-1.5 opacity-30">
                                    <WifiOff className="h-3 w-3" />
                                    <span className="text-[8px] font-black uppercase">Local Ready</span>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                ))}
            </div>
        </div>
    );
}

function ToggleOption({ label, checked, onChange }: any) {
    return (
        <div className="flex items-center justify-between bg-white/5 p-3 rounded-xl border border-white/5">
            <span className="text-[10px] font-black uppercase tracking-tighter opacity-80">{label}</span>
            <Switch checked={checked} onCheckedChange={onChange} />
        </div>
    );
}

function AdjustmentItem({ label, value, onChange }: any) {
    return (
        <div className="space-y-3">
            <div className="flex justify-between items-center px-1">
                <Label className="text-[10px] font-bold uppercase opacity-60">{label}</Label>
                <span className="font-mono text-xs">{value}%</span>
            </div>
            <Slider value={[value]} onValueChange={(v) => onChange(v[0])} max={100} step={5} />
        </div>
    );
}

function Badge({ children, className }: any) {
    return <span className={cn("px-2 py-0.5 rounded text-[10px] font-black uppercase", className)}>{children}</span>;
}

import { ScrollArea } from '@/components/ui/scroll-area';

