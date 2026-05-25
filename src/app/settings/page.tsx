'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { 
    ArrowLeft, 
    User, 
    Bell, 
    Moon, 
    Shield, 
    Smartphone, 
    Trash2, 
    LogOut, 
    ChevronRight,
    Settings,
    Info,
    Database,
    Palette,
    Check,
    Lock,
    ShieldAlert,
    RefreshCw,
    Loader2
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useTheme } from 'next-themes';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { requestNotificationPermission } from '@/firebase/messaging';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function SettingsPage() {
    const { user, auth, firestore } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();
    const { theme, setTheme } = useTheme();

    const [isUpdatingNotifs, setIsUpdatingNotifs] = useState(false);

    // Identity Role Check & Preferences
    const userRef = useMemoFirebase(() => (firestore && user ? doc(firestore, 'users', user.uid) : null), [firestore, user]);
    const { data: userData, isLoading: isProfileLoading } = useDoc<any>(userRef);
    
    const isAdmin = userData?.role === 'admin';
    const notificationsEnabled = userData?.notificationPreferences?.enabled ?? false;

    const handleNotificationToggle = async (enabled: boolean) => {
        if (!user || !userRef) return;
        setIsUpdatingNotifs(true);

        try {
            if (enabled) {
                // Trigger Permission flow and registration
                await requestNotificationPermission();
                toast({ title: "Broadcast Mode Active 🔔", description: "You will now receive ecosystem alerts." });
            } else {
                await updateDoc(userRef, {
                    'notificationPreferences.enabled': false,
                    updatedAt: serverTimestamp()
                });
                toast({ title: "Notifications Paused" });
            }
        } catch (e) {
            toast({ variant: 'destructive', title: "Update Failed", description: "Could not synchronize preferences." });
        } finally {
            setIsUpdatingNotifs(false);
        }
    };

    const handleLogout = () => {
        auth.signOut();
        toast({ title: "Logged out", description: "Come back soon! 🌿" });
        router.push('/');
    };

    const resetEcosystem = () => {
        if (confirm("Reset Ecosystem Data? This will clear all local settings, game progress, and session caches.")) {
            localStorage.clear();
            toast({ title: "Cache Cleared" });
            window.location.reload();
        }
    };

    return (
        <div className="container max-w-2xl mx-auto py-12 px-4 pb-32 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <header className="flex items-center gap-4 mb-8">
                <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full h-10 w-10">
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="text-4xl font-black italic uppercase tracking-tighter">Settings</h1>
                    <p className="text-sm text-muted-foreground font-medium">Coordinate your account nodes.</p>
                </div>
            </header>

            {/* Security Dashboard Card */}
            <Card className="rounded-[2.5rem] border-none shadow-2xl bg-indigo-950 text-white overflow-hidden relative group">
                <div className="absolute top-0 right-0 p-10 opacity-10 rotate-12 transition-transform group-hover:scale-110"><ShieldAlert className="h-32 w-32" /></div>
                <CardHeader className="p-8 relative z-10">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="h-10 w-10 bg-white/10 rounded-xl flex items-center justify-center backdrop-blur-md">
                            <Lock className="h-5 w-5 text-primary" />
                        </div>
                        <CardTitle className="text-2xl font-black italic uppercase tracking-tighter">Security Center</CardTitle>
                    </div>
                    <CardDescription className="text-indigo-200 font-medium">Encryption logs and identity standing.</CardDescription>
                </CardHeader>
                <CardContent className="p-8 pt-0 relative z-10">
                    <Button variant="outline" className="w-full rounded-xl border-white/20 text-white hover:bg-white/5 h-12 font-black uppercase italic tracking-widest text-xs" asChild>
                        <Link href="/security">Enter Security Vault <ChevronRight className="ml-2 h-4 w-4" /></Link>
                    </Button>
                </CardContent>
            </Card>

            {/* Preferences */}
            <section className="space-y-4">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-3">Ecosystem Preferences</h3>
                <Card className="rounded-[2rem] overflow-hidden border-none shadow-lg">
                    <CardContent className="p-0 divide-y">
                        <div className="p-6 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="h-12 w-12 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-600 shadow-inner">
                                    {isUpdatingNotifs ? <Loader2 className="h-6 w-6 animate-spin" /> : <Bell className="h-6 w-6" />}
                                </div>
                                <div className="space-y-0.5 max-w-[200px] sm:max-w-none">
                                    <Label className="font-bold text-base">Push Alerts</Label>
                                    <p className="text-[10px] text-muted-foreground italic leading-relaxed uppercase font-bold opacity-60">Messages, Deals, and System Broadcats.</p>
                                </div>
                            </div>
                            <Switch 
                                checked={notificationsEnabled} 
                                disabled={isUpdatingNotifs || isProfileLoading}
                                onCheckedChange={handleNotificationToggle} 
                                className="data-[state=checked]:bg-primary" 
                            />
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

            {/* Security & Data */}
            <section className="space-y-4">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-3">Node Management</h3>
                <Card className="rounded-[2rem] overflow-hidden border-none shadow-lg">
                    <CardContent className="p-0 divide-y">
                        <div className="p-6 flex items-center justify-between hover:bg-muted/30 transition-colors cursor-pointer group" onClick={() => router.push('/settings/privacy')}>
                            <div className="flex items-center gap-4">
                                <div className="h-12 w-12 rounded-2xl bg-green-50 flex items-center justify-center text-green-600 shadow-inner">
                                    <Shield className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="font-bold">Privacy Controls</p>
                                    <p className="text-[10px] text-muted-foreground italic leading-relaxed uppercase font-bold opacity-60">Coordinate visibility & data masks.</p>
                                </div>
                            </div>
                            <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
                        </div>
                        {isAdmin && (
                            <div className="p-6 flex items-center justify-between animate-in slide-in-from-left-2">
                                <div className="flex items-center gap-4">
                                    <div className="h-12 w-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-600">
                                        <Database className="h-6 w-6" />
                                    </div>
                                    <div className="space-y-0.5">
                                        <p className="font-bold">Admin Trace</p>
                                        <p className="text-[10px] text-muted-foreground italic uppercase font-bold opacity-60">Purge local cache nodes.</p>
                                    </div>
                                </div>
                                <Button variant="outline" size="sm" className="rounded-full h-10 px-6 text-[10px] font-black uppercase italic gap-2 border-primary/20 text-primary" onClick={resetEcosystem}>
                                    <RefreshCw className="h-3.5 w-3.5" /> Force Reset
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </section>

            <div className="pt-8">
                <Button variant="destructive" className="w-full h-16 rounded-[1.8rem] font-black italic uppercase tracking-widest gap-3 shadow-xl transition-all active:scale-95" onClick={handleLogout}>
                    <LogOut className="h-5 w-5" /> Execute Sign Out
                </Button>
            </div>
        </div>
    );
}
