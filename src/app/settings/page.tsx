
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc, updateDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { 
    ArrowLeft, 
    Bell, 
    Moon, 
    Shield, 
    Smartphone, 
    LogOut, 
    ChevronRight,
    Lock,
    ShieldAlert,
    RefreshCw,
    Loader2,
    MessageSquare,
    Plus,
    X,
    Sparkles,
    Volume2,
    Vibrate,
    Zap,
    Database,
    Eye,
    ShieldCheck,
    Map
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useTheme } from 'next-themes';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { requestNotificationPermission } from '@/firebase/messaging';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { audioManager, type GameSettings } from '@/lib/audio-manager';
import { restartAppTour } from '@/components/onboarding/AppTour';

const DEFAULT_GAME_SETTINGS: GameSettings = {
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

export default function SettingsPage() {
    const { user, auth, firestore } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();
    const { theme, setTheme } = useTheme();

    const [isUpdatingNotifs, setIsUpdatingNotifs] = useState(false);
    const [newReply, setNewReply] = useState('');
    
    // Persistent Game & UI Settings
    const [gameSettings, setGameSettings] = useLocalStorage<GameSettings>('gameSettings', DEFAULT_GAME_SETTINGS);
    const [highPerfMode, setHighPerfMode] = useLocalStorage<boolean>('high_performance_mode', false);

    const userRef = useMemoFirebase(() => (firestore && user ? doc(firestore, 'users', user.uid) : null), [firestore, user]);
    const commentRepliesRef = useMemoFirebase(() => (firestore && user ? doc(firestore, 'users', user.uid, 'settings', 'commentReplies') : null), [firestore, user]);

    const { data: userData, isLoading: isProfileLoading } = useDoc<any>(userRef);
    const { data: commentRepliesData } = useDoc<any>(commentRepliesRef);
    
    const isAdmin = userData?.role === 'admin';
    const notificationsEnabled = userData?.notificationPreferences?.enabled ?? false;
    const currentReplies = commentRepliesData?.replies || ["😂 Haha", "🔥 Fire!", "Facts!", "I agree", "Where to buy?", "Nice!", "💯"];

    const handleNotificationToggle = async (enabled: boolean) => {
        if (!user || !userRef) return;
        setIsUpdatingNotifs(true);
        try {
            if (enabled) {
                await requestNotificationPermission();
                toast({ title: "Broadcast Mode Active 🔔" });
            } else {
                await updateDoc(userRef, { 'notificationPreferences.enabled': false, updatedAt: serverTimestamp() });
                toast({ title: "Notifications Paused" });
            }
        } catch (e) {
            toast({ variant: 'destructive', title: "Update Failed" });
        } finally {
            setIsUpdatingNotifs(false);
        }
    };

    const handleAddReply = async () => {
        if (!newReply.trim() || !commentRepliesRef) return;
        if (currentReplies.length >= 8) {
            toast({ variant: 'destructive', title: "Limit Reached", description: "You can only have 8 quick replies." });
            return;
        }
        const updated = [...currentReplies, newReply.trim()];
        await setDoc(commentRepliesRef, { replies: updated }, { merge: true });
        setNewReply('');
        toast({ title: "Reply Node Added ✨" });
    };

    const handleRemoveReply = async (index: number) => {
        if (!commentRepliesRef) return;
        const updated = currentReplies.filter((_: any, i: number) => i !== index);
        await setDoc(commentRepliesRef, { replies: updated }, { merge: true });
        toast({ title: "Reply Removed" });
    };

    const updateAudioSetting = (key: keyof GameSettings, value: any) => {
        audioManager.vibrate(10);
        setGameSettings(prev => ({ ...prev, [key]: value }));
        setTimeout(() => audioManager.refreshSettings(), 50);
    };

    const handleLogout = () => {
        auth.signOut();
        router.push('/');
    };

    const handleRestartTour = () => {
        audioManager.playSFX('pop');
        toast({ title: "Tour Re-syncing...", description: "Ecosystem map will reset." });
        setTimeout(() => restartAppTour(), 500);
    };

    return (
        <div className="container max-w-2xl mx-auto py-12 px-4 pb-32 space-y-12 animate-in fade-in duration-500">
            <header className="flex items-center gap-4 mb-8">
                <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full h-10 w-10">
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="text-4xl font-black italic uppercase tracking-tighter">Settings</h1>
                    <p className="text-sm text-muted-foreground font-medium">Coordinate your account nodes.</p>
                </div>
            </header>

            {/* Privacy Hub Bridge */}
            <Card className="rounded-[2.5rem] bg-indigo-950 text-white border-none shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12 transition-transform group-hover:scale-110">
                    <ShieldCheck className="h-24 w-24" />
                </div>
                <CardHeader className="p-8 pb-4 relative z-10">
                    <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center mb-4">
                        <Lock className="h-6 w-6 text-indigo-400" />
                    </div>
                    <CardTitle className="text-2xl font-black italic uppercase tracking-tighter">Privacy & Security</CardTitle>
                    <CardDescription className="text-indigo-200/60 font-medium">Manage your visibility and data nodes.</CardDescription>
                </CardHeader>
                <CardContent className="p-8 pt-0 relative z-10">
                    <Button variant="secondary" className="w-full rounded-xl font-black uppercase italic tracking-widest gap-2 h-12" asChild>
                        <Link href="/settings/privacy">Enter Privacy Vault <ChevronRight className="h-4 w-4" /></Link>
                    </Button>
                </CardContent>
            </Card>

            {/* Quick Replies Manager */}
            <section className="space-y-4">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-3">Communication Nodes</h3>
                <Card className="rounded-[2rem] shadow-xl border-none overflow-hidden">
                    <CardHeader className="bg-primary/5 pb-4">
                        <CardTitle className="text-xl font-black italic uppercase tracking-tighter flex items-center gap-3">
                            <MessageSquare className="h-5 w-5 text-primary" />
                            Quick Replies
                        </CardTitle>
                        <CardDescription className="text-[10px] font-bold uppercase opacity-60">Custom chips for community interaction.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-6 space-y-6">
                        <div className="flex gap-2">
                            <Input 
                                value={newReply} 
                                onChange={e => setNewReply(e.target.value)} 
                                placeholder="Add new reply..." 
                                className="h-11 rounded-xl bg-muted/30 border-none shadow-inner font-bold"
                                maxLength={20}
                            />
                            <Button size="icon" className="h-11 w-11 rounded-xl shadow-lg" onClick={handleAddReply} disabled={!newReply.trim()}>
                                <Plus className="h-5 w-5" />
                            </Button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {currentReplies.map((reply: string, i: number) => (
                                <div key={i} className="bg-muted/40 p-2 pl-4 pr-1 rounded-xl border flex items-center gap-2 group hover:border-primary/20 transition-all">
                                    <span className="text-[10px] font-black uppercase italic tracking-tighter">{reply}</span>
                                    <button onClick={() => handleRemoveReply(i)} className="p-1 rounded-lg text-destructive hover:bg-red-50 transition-colors">
                                        <X className="h-3 w-3" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </section>

            {/* Sensory Protocol */}
            <section className="space-y-4">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-3">Sensory Protocol</h3>
                <Card className="rounded-[2.5rem] overflow-hidden border-none shadow-lg">
                    <CardContent className="p-0 divide-y">
                        <div className="p-6 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="h-12 w-12 rounded-2xl bg-teal-50 flex items-center justify-center text-teal-600 shadow-inner">
                                    <Volume2 className="h-6 w-6" />
                                </div>
                                <div className="space-y-0.5">
                                    <Label className="font-bold text-base">Sound Effects</Label>
                                    <p className="text-[10px] text-muted-foreground italic leading-relaxed uppercase font-bold opacity-60">Audible feedback for ecosystem actions.</p>
                                </div>
                            </div>
                            <Switch checked={gameSettings.soundEnabled} onCheckedChange={(v) => updateAudioSetting('soundEnabled', v)} />
                        </div>
                        <div className="p-6 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="h-12 w-12 rounded-2xl bg-pink-50 flex items-center justify-center text-pink-600 shadow-inner">
                                    <Vibrate className="h-6 w-6" />
                                </div>
                                <div className="space-y-0.5">
                                    <Label className="font-bold text-base">Haptic Pulse</Label>
                                    <p className="text-[10px] text-muted-foreground italic leading-relaxed uppercase font-bold opacity-60">Physical vibration nodes on mobile hardware.</p>
                                </div>
                            </div>
                            <Switch checked={gameSettings.hapticEnabled} onCheckedChange={(v) => updateAudioSetting('hapticEnabled', v)} />
                        </div>
                    </CardContent>
                </Card>
            </section>

            {/* User Guidance Hub */}
            <section className="space-y-4">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-3">Ecosystem Guidance</h3>
                <Card className="rounded-[2.5rem] overflow-hidden border-none shadow-lg">
                    <CardContent className="p-0">
                        <button 
                            onClick={handleRestartTour}
                            className="w-full p-6 flex items-center justify-between hover:bg-muted/30 transition-colors group"
                        >
                            <div className="flex items-center gap-4 text-left">
                                <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                                    <Map className="h-6 w-6" />
                                </div>
                                <div className="space-y-0.5">
                                    <Label className="font-bold text-base cursor-pointer">Ecosystem Walkthrough</Label>
                                    <p className="text-[10px] text-muted-foreground italic leading-relaxed uppercase font-bold opacity-60">Restart the interactive feature tour.</p>
                                </div>
                            </div>
                            <ChevronRight className="h-4 w-4 text-muted-foreground opacity-20 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                        </button>
                    </CardContent>
                </Card>
            </section>

            {/* Ecosystem Preferences */}
            <section className="space-y-4">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-3">System Identity</h3>
                <Card className="rounded-[2.5rem] overflow-hidden border-none shadow-lg">
                    <CardContent className="p-0 divide-y">
                        <div className="p-6 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="h-12 w-12 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-600 shadow-inner">
                                    {isUpdatingNotifs ? <Loader2 className="h-6 w-6 animate-spin" /> : <Bell className="h-6 w-6" />}
                                </div>
                                <div className="space-y-0.5">
                                    <Label className="font-bold text-base">Push Alerts</Label>
                                    <p className="text-[10px] text-muted-foreground italic leading-relaxed uppercase font-bold opacity-60">Broadcasts and private transmissions.</p>
                                </div>
                            </div>
                            <Switch checked={notificationsEnabled} disabled={isUpdatingNotifs || isProfileLoading} onCheckedChange={handleNotificationToggle} />
                        </div>
                        <div className="p-6 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="h-12 w-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 shadow-inner">
                                    <Moon className="h-6 w-6" />
                                </div>
                                <div className="space-y-0.5">
                                    <Label className="font-bold text-base">Visual Mode</Label>
                                    <p className="text-[10px] text-muted-foreground italic leading-relaxed uppercase font-bold opacity-60">System interface adjustment.</p>
                                </div>
                            </div>
                            <Select value={theme} onValueChange={setTheme}>
                                <SelectTrigger className="w-[120px] h-9 rounded-full border-muted-foreground/20 font-black uppercase text-[10px] tracking-tighter">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl">
                                    <SelectItem value="light">Studio Light</SelectItem>
                                    <SelectItem value="dark">Vibe Dark</SelectItem>
                                    <SelectItem value="blue">Deep Blue</SelectItem>
                                    <SelectItem value="system">Auto Node</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                </Card>
            </section>

            {/* Storage & Maintenance */}
            <section className="space-y-4">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-3">Storage & Performance</h3>
                <Card className="rounded-[2.5rem] overflow-hidden border-none shadow-lg">
                    <CardContent className="p-0 divide-y">
                        <div className="p-6 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="h-12 w-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-inner">
                                    <Zap className="h-6 w-6" />
                                </div>
                                <div className="space-y-0.5">
                                    <Label className="font-bold text-base">High-Performance Mode</Label>
                                    <p className="text-[10px] text-muted-foreground italic leading-relaxed uppercase font-bold opacity-60">Optimizes hardware for 60FPS fluid motion.</p>
                                </div>
                            </div>
                            <Switch checked={highPerfMode} onCheckedChange={setHighPerfMode} />
                        </div>
                        <div className="p-6 flex items-center justify-between group">
                            <div className="flex items-center gap-4">
                                <div className="h-12 w-12 rounded-2xl bg-red-50 flex items-center justify-center text-red-600 shadow-inner">
                                    <Database className="h-6 w-6" />
                                </div>
                                <div className="space-y-0.5">
                                    <Label className="font-bold text-base">Ecosystem Archive</Label>
                                    <p className="text-[10px] text-muted-foreground italic leading-relaxed uppercase font-bold opacity-60">Manage local cache and archival nodes.</p>
                                </div>
                            </div>
                            <Button variant="outline" size="sm" asChild className="rounded-full h-8 px-4 font-black uppercase text-[9px] border-red-200 text-red-600 hover:bg-red-50">
                                <Link href="/settings/maintenance">View Archives</Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </section>

            <div className="pt-8">
                <Button variant="destructive" className="w-full h-16 rounded-[2rem] font-black italic uppercase tracking-tighter gap-3 shadow-xl transition-all active:scale-95" onClick={handleLogout}>
                    <LogOut className="h-5 w-5" /> Execute Sign Out
                </Button>
                <div className="flex items-center justify-center gap-2 mt-8 opacity-20">
                    <ShieldCheck className="h-3 w-3" />
                    <span className="text-[8px] font-black uppercase tracking-[0.4em]">Jefis Standard Protocol v2.5</span>
                </div>
            </div>
        </div>
    );
}
