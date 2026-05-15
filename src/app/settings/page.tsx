'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useUser } from '@/firebase';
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
    ShieldAlert
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useTheme } from 'next-themes';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useChatStore, ChatThemeId } from '@/lib/store';
import { CHAT_THEMES } from '@/lib/theme-config';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function SettingsPage() {
    const { user, auth } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();
    const { theme, setTheme } = useTheme();
    const { activeThemeId, setActiveThemeId } = useChatStore();

    const [notifications, setNotifications] = useState(true);

    const handleLogout = () => {
        auth.signOut();
        toast({ title: "Logged out", description: "Come back soon! 🌿" });
        router.push('/');
    };

    const clearCache = () => {
        if (typeof window !== 'undefined') {
            localStorage.clear();
            toast({ title: "Cache Cleared", description: "Local data and session history have been reset." });
            window.location.reload();
        }
    };

    return (
        <div className="container max-w-2xl mx-auto py-12 px-4 pb-32 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <header className="flex items-center gap-4 mb-8">
                <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full">
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="text-4xl font-black italic uppercase tracking-tighter">App Settings</h1>
                    <p className="text-sm text-muted-foreground font-medium">Manage your account and preferences.</p>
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
                    <CardDescription className="text-indigo-200 font-medium">Review encryption logs and identity status.</CardDescription>
                </CardHeader>
                <CardContent className="p-8 pt-0 relative z-10">
                    <Button variant="outline" className="w-full rounded-xl border-white/20 text-white hover:bg-white/5 h-12 font-black uppercase italic tracking-widest text-xs" asChild>
                        <Link href="/security">Enter Security Vault <ChevronRight className="ml-2 h-4 w-4" /></Link>
                    </Button>
                </CardContent>
            </Card>

            {/* Account Section */}
            <section className="space-y-4">
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-2">My Identity</h3>
                <Card className="rounded-[2rem] overflow-hidden border-none shadow-lg">
                    <CardContent className="p-0 divide-y">
                        <div className="p-6 flex items-center justify-between hover:bg-muted/30 transition-colors cursor-pointer" onClick={() => router.push(`/profile/${user?.uid}`)}>
                            <div className="flex items-center gap-4">
                                <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                                    <User className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="font-bold">{user?.displayName || 'User Profile'}</p>
                                    <p className="text-xs text-muted-foreground truncate max-w-[200px]">{user?.email}</p>
                                </div>
                            </div>
                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <div className="p-6 flex items-center justify-between hover:bg-muted/30 transition-colors cursor-pointer" onClick={() => router.push('/profile/edit')}>
                            <div className="flex items-center gap-4">
                                <div className="h-12 w-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                                    <Palette className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="font-bold">Edit My Vibe</p>
                                    <p className="text-xs text-muted-foreground">Bio and status emoji</p>
                                </div>
                            </div>
                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        </div>
                    </CardContent>
                </Card>
            </section>

            {/* Chat Themes Section */}
            <section className="space-y-4">
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-2 flex items-center gap-2">
                    <Palette className="h-3 w-3" /> Visual Style & Themes
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {Object.values(CHAT_THEMES).map((t) => (
                        <button
                            key={t.id}
                            onClick={() => {
                                setActiveThemeId(t.id as ChatThemeId);
                                toast({ title: `${t.name} Active`, description: "Theme updated across messages and comments." });
                            }}
                            className={cn(
                                "group relative h-32 rounded-[2rem] overflow-hidden border-4 transition-all hover:scale-105 active:scale-95",
                                activeThemeId === t.id ? "border-primary shadow-xl" : "border-white/5 grayscale hover:grayscale-0"
                            )}
                        >
                            <div className={cn("absolute inset-0 p-4 flex flex-col justify-end", t.container)}>
                                <span className={cn("text-[10px] font-black uppercase tracking-tighter text-white", t.textMain)}>{t.name}</span>
                                {activeThemeId === t.id && (
                                    <div className="absolute top-2 right-2 bg-primary rounded-full p-1 shadow-lg">
                                        <Check className="h-3 w-3 text-white" />
                                    </div>
                                )}
                            </div>
                        </button>
                    ))}
                </div>
            </section>

            {/* Preferences */}
            <section className="space-y-4">
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-2">Preferences</h3>
                <Card className="rounded-[2rem] overflow-hidden border-none shadow-lg">
                    <CardContent className="p-0 divide-y">
                        <div className="p-6 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="h-12 w-12 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-600">
                                    <Bell className="h-6 w-6" />
                                </div>
                                <div className="space-y-0.5">
                                    <Label className="font-bold text-base">Push Notifications</Label>
                                    <p className="text-xs text-muted-foreground">Alerts for messages and sales</p>
                                </div>
                            </div>
                            <Switch checked={notifications} onCheckedChange={setNotifications} className="data-[state=checked]:bg-primary" />
                        </div>
                        <div className="p-6 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="h-12 w-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                                    <Moon className="h-6 w-6" />
                                </div>
                                <div className="space-y-0.5">
                                    <Label className="font-bold text-base">Theme Appearance</Label>
                                    <p className="text-xs text-muted-foreground">Light, Dark or System</p>
                                </div>
                            </div>
                            <Select value={theme} onValueChange={setTheme}>
                                <SelectTrigger className="w-[120px] h-9 rounded-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="light">Light</SelectItem>
                                    <SelectItem value="dark">Dark</SelectItem>
                                    <SelectItem value="system">System</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                </Card>
            </section>

            {/* Security & Data */}
            <section className="space-y-4">
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-2">Security & Data</h3>
                <Card className="rounded-[2rem] overflow-hidden border-none shadow-lg">
                    <CardContent className="p-0 divide-y">
                        <div className="p-6 flex items-center justify-between hover:bg-muted/30 transition-colors cursor-pointer" onClick={() => router.push('/settings/privacy')}>
                            <div className="flex items-center gap-4">
                                <div className="h-12 w-12 rounded-2xl bg-green-50 flex items-center justify-center text-green-600">
                                    <Shield className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="font-bold">Privacy Center</p>
                                    <p className="text-xs text-muted-foreground">Manage profile visibility</p>
                                </div>
                            </div>
                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <div className="p-6 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="h-12 w-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-600">
                                    <Database className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="font-bold">Data & Storage</p>
                                    <p className="text-xs text-muted-foreground">Manage local app cache</p>
                                </div>
                            </div>
                            <Button variant="outline" size="sm" className="rounded-full h-8 text-[10px] font-black uppercase" onClick={clearCache}>
                                <Trash2 className="h-3 w-3 mr-1.5" /> Clear
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </section>

            <div className="pt-8">
                <Button variant="destructive" className="w-full h-14 rounded-[1.5rem] font-black italic uppercase tracking-tighter gap-3 shadow-xl" onClick={handleLogout}>
                    <LogOut className="h-5 w-5" /> Sign Out
                </Button>
            </div>
        </div>
    );
}
