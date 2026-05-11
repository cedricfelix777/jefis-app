
'use client';

import React, { useState } from 'react';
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
    Music,
    VolumeX,
    RotateCcw,
    Check,
    Download,
    Trash2,
    X,
    Sparkles,
    PlayCircle,
    Puzzle
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { audioManager, type GameSettings } from '@/lib/audio-manager';
import { useToast } from '@/hooks/use-toast';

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
    const { toast } = useToast();

    const updateSetting = (key: keyof GameSettings, value: any) => {
        const newSettings = { ...settings, [key]: value };
        setSettings(newSettings);
        audioManager.refreshSettings();
    };

    const handleExport = () => {
        const data = JSON.stringify({ settings, timestamp: new Date().toISOString() }, null, 2);
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'simu-ze2-gaming-data.json';
        link.click();
        toast({ title: "Data Exported", description: "Your game progress and settings have been downloaded." });
    };

    const handleReset = () => {
        setSettings(DEFAULT_SETTINGS);
        localStorage.removeItem('tictactoe-xp');
        // In a real app, clear relevant Firestore docs here
        toast({ title: "Progress Reset", description: "All local gaming data has been cleared." });
        audioManager.refreshSettings();
    };

    const games = [
        { id: 'swap-puzzle', title: 'Swap Puzzle', description: 'Reconstruct fragmented images in a high-speed logic race.', icon: Puzzle, href: '/gaming/swap-puzzle', color: 'text-primary', bg: 'bg-primary/5', border: 'border-primary/20', isNew: true },
        { id: 'checkers', title: 'Classic Checkers', description: 'Battle for the board in this high-stakes strategy game.', icon: Grid3X3, href: '/gaming/checkers', color: 'text-red-500', bg: 'bg-red-500/5', border: 'border-red-500/20' },
        { id: 'logo-crush', title: 'Logo Crush', description: 'The ultimate bubble-shooter challenge. Match brand icons!', icon: Target, href: '/gaming/logo-crush', color: 'text-indigo-500', bg: 'bg-indigo-500/5', border: 'border-indigo-500/20' },
        { id: 'last-card', title: 'Last Card', description: 'Tactical card battle. First one to empty their hand wins!', icon: Layers, href: '/gaming/last-card', color: 'text-emerald-500', bg: 'bg-emerald-500/5', border: 'border-emerald-500/20' },
        { id: 'pattern-recall', title: 'Pattern Recall', description: 'Test your focus. Repeat the sequence as the grid grows!', icon: Brain, href: '/gaming/memory', color: 'text-pink-500', bg: 'bg-pink-500/5', border: 'border-pink-500/20' },
        { id: 'circuit', title: 'Circuit Connect', description: 'Rotate terminals to restore power. 100 levels!', icon: Zap, href: '/gaming/circuit', color: 'text-teal-500', bg: 'bg-teal-500/5', border: 'border-teal-500/20' },
        { id: 'rps', title: 'Rock Paper Scissors', description: 'The classic battle of wits. Play in real-time.', icon: Scissors, href: '/gaming/rps', color: 'text-amber-500', bg: 'bg-amber-500/5', border: 'border-amber-500/20' },
        { id: 'tictactoe', title: 'X and O', description: 'Conquer the city levels against AI or a friend.', icon: Hash, href: '/gaming/tictactoe', color: 'text-blue-500', bg: 'bg-blue-500/5', border: 'border-blue-500/20' }
    ];

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">
            <div className="flex justify-between items-center mb-12">
                <div className="flex items-center gap-4">
                    <div className="bg-primary/10 p-4 rounded-full">
                        <Gamepad2 className="h-8 w-8 text-primary" />
                    </div>
                    <div>
                        <h1 className="text-4xl font-headline font-bold text-primary italic uppercase tracking-tighter">Gaming Zone</h1>
                        <p className="text-muted-foreground text-sm font-medium">Choose a battle and start the fun!</p>
                    </div>
                </div>

                <Dialog>
                    <DialogTrigger asChild>
                        <Button variant="outline" className="rounded-full gap-2 border-primary/20 h-12 px-6 hover:bg-primary/5 shadow-sm">
                            <Settings2 className="h-4 w-4" />
                            Settings
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="rounded-[2.5rem] max-w-lg bg-slate-900 text-white border-white/10 p-0 overflow-hidden">
                        <div className="p-8 pb-4 flex items-center justify-between border-b border-white/5">
                            <h2 className="text-3xl font-black italic uppercase tracking-tighter text-primary">Game Settings</h2>
                        </div>
                        
                        <div className="p-8 h-[60vh] overflow-y-auto space-y-10 scrollbar-hide">
                            {/* Section 1: Audio */}
                            <section className="space-y-6">
                                <h3 className="text-xs font-black uppercase tracking-widest text-primary/60 flex items-center gap-2">
                                    <Volume2 className="h-4 w-4" /> Audio Console
                                </h3>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <Label className="text-[10px] font-bold uppercase opacity-60">Master Volume</Label>
                                        <span className="font-mono text-xs">{settings.volume}%</span>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        {settings.volume === 0 ? <VolumeX className="h-5 w-5 opacity-40" /> : <Volume2 className="h-5 w-5 opacity-40" />}
                                        <Slider value={[settings.volume]} onValueChange={(v) => updateSetting('volume', v[0])} max={100} step={5} />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4 pt-2">
                                        <ToggleOption label="Game Sounds" checked={settings.soundEnabled} onChange={(v) => updateSetting('soundEnabled', v)} />
                                        <ToggleOption label="Music" checked={settings.musicEnabled} onChange={(v) => updateSetting('musicEnabled', v)} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-bold uppercase opacity-60">Music Style</Label>
                                        <div className="flex gap-2">
                                            <Select value={settings.musicStyle} onValueChange={(v: any) => updateSetting('musicStyle', v)}>
                                                <SelectTrigger className="bg-white/5 border-none h-12 rounded-xl flex-1"><SelectValue /></SelectTrigger>
                                                <SelectContent>
                                                    {['Calm', 'Energetic', 'Retro', 'Electronic', 'None'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                                                </SelectContent>
                                            </Select>
                                            {settings.musicStyle !== 'None' && (
                                                <Button variant="ghost" size="icon" className="h-12 w-12 bg-white/5 rounded-xl" onClick={() => audioManager.previewBGM(settings.musicStyle)}>
                                                    <PlayCircle className="h-5 w-5" />
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* Section 2: Haptics */}
                            <section className="space-y-6">
                                <h3 className="text-xs font-black uppercase tracking-widest text-primary/60 flex items-center gap-2">
                                    <Vibrate className="h-4 w-4" /> Haptic Feedback
                                </h3>
                                <div className="space-y-6">
                                    <ToggleOption label="Vibration Feedback" checked={settings.hapticEnabled} onChange={(v) => updateSetting('hapticEnabled', v)} />
                                    <div className="space-y-3">
                                        <Label className="text-[10px] font-bold uppercase opacity-60">Intensity</Label>
                                        <div className="grid grid-cols-3 gap-2">
                                            {['Gentle', 'Normal', 'Strong'].map((i: any) => (
                                                <Button key={i} variant={settings.hapticIntensity === i ? 'default' : 'outline'} className="h-10 text-[10px] uppercase font-black rounded-xl border-white/5" onClick={() => { updateSetting('hapticIntensity', i); audioManager.vibrate(50); }}>
                                                    {i}
                                                </Button>
                                            ))}
                                        </div>
                                    </div>
                                    <Button variant="outline" className="w-full h-12 rounded-xl border-white/10 font-bold" onClick={() => audioManager.vibrate([100, 50, 100])}>Feel it now</Button>
                                </div>
                            </section>

                            {/* Section 3: Difficulty */}
                            <section className="space-y-6">
                                <h3 className="text-xs font-black uppercase tracking-widest text-primary/60 flex items-center gap-2">
                                    <Target className="h-4 w-4" /> Global Challenge
                                </h3>
                                <div className="space-y-4">
                                    <div className="grid grid-cols-3 gap-2">
                                        {['Casual', 'Intermediate', 'Competitive'].map((d: any) => (
                                            <Button key={d} variant={settings.difficulty === d ? 'default' : 'outline'} className="h-10 text-[10px] uppercase font-black rounded-xl border-white/5" onClick={() => updateSetting('difficulty', d)}>
                                                {d}
                                            </Button>
                                        ))}
                                    </div>
                                    <p className="text-[10px] text-center text-white/40 italic">Changes AI strength and level time limits globally.</p>
                                </div>
                            </section>

                            {/* Section 4: Display */}
                            <section className="space-y-6">
                                <h3 className="text-xs font-black uppercase tracking-widest text-primary/60 flex items-center gap-2">
                                    <Sparkles className="h-4 w-4" /> Display & UI
                                </h3>
                                <div className="space-y-4">
                                    <ToggleOption label="Atmospheric Backgrounds" checked={settings.showBackgrounds} onChange={(v) => updateSetting('showBackgrounds', v)} />
                                    <div className="space-y-3">
                                        <Label className="text-[10px] font-bold uppercase opacity-60">Animation Speed</Label>
                                        <div className="grid grid-cols-3 gap-2">
                                            {['Slow', 'Normal', 'Fast'].map((s: any) => (
                                                <Button key={s} variant={settings.animationSpeed === s ? 'default' : 'outline'} className="h-10 text-[10px] uppercase font-black rounded-xl border-white/5" onClick={() => updateSetting('animationSpeed', s)}>
                                                    {s}
                                                </Button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* Section 5: Data */}
                            <section className="space-y-4 pt-4 border-t border-white/5">
                                <div className="grid grid-cols-1 gap-3">
                                    <Button variant="outline" className="h-12 rounded-xl border-white/10 gap-2" onClick={handleExport}><Download className="h-4 w-4" /> Export Data</Button>
                                    <Button variant="destructive" className="h-12 rounded-xl gap-2" onClick={handleReset}><Trash2 className="h-4 w-4" /> Reset All Progress</Button>
                                </div>
                            </section>
                        </div>
                        <div className="p-4 bg-black/20 text-center">
                            <DialogClose asChild><Button variant="ghost" className="uppercase font-black text-xs tracking-widest opacity-60 hover:opacity-100">Close Settings</Button></DialogClose>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
                {games.map((game) => (
                    <Link key={game.id} href={game.href}>
                        <Card className={cn("h-full hover:shadow-xl transition-all hover:-translate-y-1 cursor-pointer group relative overflow-hidden", game.border)}>
                            {game.isNew && (
                                <div className="absolute top-0 right-0 bg-primary text-white text-[10px] font-black uppercase px-3 py-1 rounded-bl-xl z-10 animate-pulse">
                                    New
                                </div>
                            )}
                            <CardHeader>
                                <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110", game.bg, game.color)}>
                                    <game.icon className="h-6 w-6" />
                                </div>
                                <CardTitle className="text-2xl font-black italic uppercase tracking-tighter">{game.title}</CardTitle>
                                <CardDescription className="font-medium text-sm leading-relaxed">{game.description}</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className={cn("flex items-center font-black text-sm uppercase tracking-wider", game.color)}>
                                    Launch <ArrowRight className="ml-2 h-4 w-4" />
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                ))}
            </div>
        </div>
    );
}

function ToggleOption({ label, checked, onChange }: { label: string, checked: boolean, onChange: (v: boolean) => void }) {
    return (
        <div className="flex items-center justify-between bg-white/5 p-3 rounded-xl border border-white/5">
            <span className="text-[10px] font-black uppercase tracking-tighter opacity-80">{label}</span>
            <Switch checked={checked} onCheckedChange={onChange} />
        </div>
    );
}

function Button({ children, className, variant = 'default', ...props }: any) {
  const variants: any = {
    default: "bg-primary text-primary-foreground hover:bg-primary/90",
    outline: "border border-input bg-transparent hover:bg-accent",
    ghost: "hover:bg-accent hover:text-accent-foreground",
    destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
  };
  return <button className={cn("inline-flex items-center justify-center transition-colors text-sm font-medium", variants[variant], className)} {...props}>{children}</button>;
}
