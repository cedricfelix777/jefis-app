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
    Sparkles
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useTheme } from 'next-themes';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { requestNotificationPermission } from '@/firebase/messaging';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { Input } from '@/components/ui/input';

export default function SettingsPage() {
    const { user, auth, firestore } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();
    const { theme, setTheme } = useTheme();

    const [isUpdatingNotifs, setIsUpdatingNotifs] = useState(false);
    const [newReply, setNewReply] = useState('');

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

    const handleLogout = () => {
        auth.signOut();
        router.push('/');
    };

    return (
        <div className="container max-w-2xl mx-auto py-12 px-4 pb-32 space-y-8 animate-in fade-in duration-500">
            <header className="flex items-center gap-4 mb-8">
                <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full h-10 w-10">
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="text-4xl font-black italic uppercase tracking-tighter">Settings</h1>
                    <p className="text-sm text-muted-foreground font-medium">Coordinate your account nodes.</p>
                </div>
            </header>

            {/* Quick Replies Manager */}
            <section className="space-y-4">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-3">Communication Nodes</h3>
                <Card className="rounded-[2rem] shadow-xl border-none overflow-hidden">
                    <CardHeader className="bg-primary/5 pb-4">
                        <CardTitle className="text-xl font-black italic uppercase tracking-tighter flex items-center gap-3">
                            <Sparkles className="h-5 w-5 text-primary" />
                            Manage Quick Replies
                        </CardTitle>
                        <CardDescription className="text-[10px] font-bold uppercase opacity-60">Custom chips for comments (Max 8)</CardDescription>
                    </CardHeader>
                    <CardContent className="p-6 space-y-6">
                        <div className="flex gap-2">
                            <Input 
                                value={newReply} 
                                onChange={e => setNewReply(e.target.value)} 
                                placeholder="Add new reply phrase..." 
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
                                <div className="space-y-0.5">
                                    <Label className="font-bold text-base">Push Alerts</Label>
                                    <p className="text-[10px] text-muted-foreground italic leading-relaxed uppercase font-bold opacity-60">Messages, Deals, and System Broadcasts.</p>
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

            <div className="pt-8">
                <Button variant="destructive" className="w-full h-16 rounded-[1.8rem] font-black italic uppercase tracking-widest gap-3 shadow-xl transition-all active:scale-95" onClick={handleLogout}>
                    <LogOut className="h-5 w-5" /> Execute Sign Out
                </Button>
            </div>
        </div>
    );
}
