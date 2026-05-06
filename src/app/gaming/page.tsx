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
    Check
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { audioManager } from '@/lib/audio-manager';

export type GameSettings = {
  volume: number;
  soundEnabled: boolean;
  musicEnabled: boolean;
  hapticEnabled: boolean;
  musicStyle: 'Calm' | 'Energetic' | 'Retro' | 'Electronic' | 'No Music';
  difficulty: 'Casual' | 'Intermediate' | 'Competitive';
};

const DEFAULT_SETTINGS: GameSettings = {
  volume: 80,
  soundEnabled: true,
  musicEnabled: true,
  hapticEnabled: true,
  musicStyle: 'Calm',
  difficulty: 'Casual'
};

export default function GamingZoneHub() {
    const [settings, setSettings] = useLocalStorage<GameSettings>('gameSettings', DEFAULT_SETTINGS);

    const updateSetting = (key: keyof GameSettings, value: any) => {
        const newSettings = { ...settings, [key]: value };
        setSettings(newSettings);
        
        if (key === 'volume') audioManager.setVolume(value);
        if (key === 'musicStyle' || key === 'musicEnabled') {
            audioManager.playBGM(newSettings.musicStyle, newSettings.musicEnabled);
        }
    };

    const games = [
        {
            id: 'checkers',
            title: 'Classic Checkers',
            description: 'Battle for the board in this high-stakes strategy game. Jumps are mandatory, no mercy!',
            icon: Grid3X3,
            href: '/gaming/checkers',
            color: 'text-red-500',
            bg: 'bg-red-500/5',
            border: 'border-red-500/20',
            isNew: true
        },
        {
            id: 'logo-crush',
            title: 'Logo Crush',
            description: 'The ultimate bubble-shooter challenge. Match brand icons, trigger combos, and clear the board!',
            icon: Target,
            href: '/gaming/logo-crush',
            color: 'text-indigo-500',
            bg: 'bg-indigo-500/5',
            border: 'border-indigo-500/20',
        },
        {
            id: 'last-card',
            title: 'Last Card',
            description: 'The tactical card battle. Stack penalties, skip turns, and be the first to clear your hand!',
            icon: Layers,
            href: '/gaming/last-card',
            color: 'text-emerald-500',
            bg: 'bg-emerald-500/5',
            border: 'border-emerald-500/20',
        },
        {
            id: 'pattern-recall',
            title: 'Pattern Recall',
            description: 'Test your focus. Repeat the sequence as the grid grows and speeds up!',
            icon: Brain,
            href: '/gaming/memory',
            color: 'text-pink-500',
            bg: 'bg-pink-500/5',
            border: 'border-pink-500/20',
        },
        {
            id: 'circuit',
            title: 'Circuit Connect',
            description: 'Rotate terminals to restore power. 100 levels + Multiplayer races!',
            icon: Zap,
            href: '/gaming/circuit',
            color: 'text-primary',
            bg: 'bg-primary/5',
            border: 'border-primary/20',
        },
        {
            id: 'rps',
            title: 'Rock Paper Scissors',
            description: 'The classic battle of wits. Play against a friend in real-time.',
            icon: Scissors,
            href: '/gaming/rps',
            color: 'text-amber-500',
            bg: 'bg-amber-500/5',
            border: 'border-amber-500/20'
        },
        {
            id: 'tictactoe',
            title: 'X and O (Tic-Tac-Toe)',
            description: 'Conquer the city levels against AI or challenge a friend to a match.',
            icon: Hash,
            href: '/gaming/tictactoe',
            color: 'text-blue-500',
            bg: 'bg-blue-500/5',
            border: 'border-blue-500/20'
        }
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
                            Global Config
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="rounded-[2rem] max-w-md bg-slate-900 text-white border-white/10">
                        <DialogHeader>
                            <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter text-primary">Game Settings</DialogTitle>
                        </DialogHeader>
                        <div className="py-6 space-y-8">
                            {/* Volume */}
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Master Volume</Label>
                                    <span className="font-mono text-xs font-bold">{settings.volume}%</span>
                                </div>
                                <div className="flex items-center gap-4">
                                    {settings.volume === 0 ? <VolumeX className="h-5 w-5 opacity-40" /> : <Volume2 className="h-5 w-5 opacity-40" />}
                                    <Slider 
                                        value={[settings.volume]} 
                                        onValueChange={(v) => updateSetting('volume', v[0])} 
                                        max={100} 
                                        step={5} 
                                    />
                                </div>
                            </div>

                            {/* Toggles Grid */}
                            <div className="grid grid-cols-2 gap-4">
                                <ToggleOption 
                                    label="Sound FX" 
                                    checked={settings.soundEnabled} 
                                    onChange={(v) => updateSetting('soundEnabled', v)} 
                                    icon={<Zap className="h-4 w-4" />}
                                />
                                <ToggleOption 
                                    label="Music" 
                                    checked={settings.musicEnabled} 
                                    onChange={(v) => updateSetting('musicEnabled', v)} 
                                    icon={<Music className="h-4 w-4" />}
                                />
                                <ToggleOption 
                                    label="Haptics" 
                                    checked={settings.hapticEnabled} 
                                    onChange={(v) => updateSetting('hapticEnabled', v)} 
                                    icon={<Vibrate className="h-4 w-4" />}
                                />
                            </div>

                            {/* Selectors */}
                            <div className="space-y-4 pt-4 border-t border-white/5">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase opacity-60">Music Style</Label>
                                        <Select value={settings.musicStyle} onValueChange={(v: any) => updateSetting('musicStyle', v)}>
                                            <SelectTrigger className="bg-white/5 border-none rounded-xl h-12"><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                {['Calm', 'Energetic', 'Retro', 'Electronic', 'No Music'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase opacity-60">Difficulty</Label>
                                        <Select value={settings.difficulty} onValueChange={(v: any) => updateSetting('difficulty', v)}>
                                            <SelectTrigger className="bg-white/5 border-none rounded-xl h-12"><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                {['Casual', 'Intermediate', 'Competitive'].map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>

                            <Button 
                                variant="ghost" 
                                className="w-full h-12 rounded-xl text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-white"
                                onClick={() => setSettings(DEFAULT_SETTINGS)}
                            >
                                <RotateCcw className="h-3 w-3 mr-2" /> Reset to Default
                            </Button>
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
                                    New Game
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
                                    Play Now <ArrowRight className="ml-2 h-4 w-4" />
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                ))}
            </div>
        </div>
    );
}

function ToggleOption({ label, checked, onChange, icon }: any) {
    return (
        <div className="flex items-center justify-between bg-white/5 p-3 rounded-2xl border border-white/5">
            <div className="flex items-center gap-2">
                <span className="text-primary">{icon}</span>
                <span className="text-[10px] font-black uppercase tracking-tighter">{label}</span>
            </div>
            <Switch checked={checked} onCheckedChange={onChange} />
        </div>
    );
}

function Button({ children, className, variant = 'default', ...props }: any) {
  const variants: any = {
    default: "bg-primary text-primary-foreground hover:bg-primary/90",
    outline: "border border-input bg-transparent hover:bg-accent",
    ghost: "hover:bg-accent hover:text-accent-foreground",
    secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
  };
  return <button className={cn("inline-flex items-center justify-center transition-colors text-sm font-medium", variants[variant], className)} {...props}>{children}</button>;
}
