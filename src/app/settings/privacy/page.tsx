"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Lock, ShieldCheck, Eye, Loader2, Bot, Sparkles, Share2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

/**
 * @fileOverview Jefis Privacy Center.
 * Manages user visibility nodes and data masks.
 */
export default function PrivacyCenter() {
    const { user, firestore } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();

    const userDocRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return doc(firestore, 'users', user.uid);
    }, [user, firestore]);

    const { data: profile, isLoading } = useDoc<any>(userDocRef);

    const [isPrivate, setIsPrivate] = useState(false);
    const [privacySettings, setPrivacySettings] = useState({
        show_birthday: true,
        show_location: true,
        show_status: true,
        posts_only_to_followers: false
    });

    useEffect(() => {
        if (profile) {
            setIsPrivate(profile.is_private || false);
            setPrivacySettings({
                show_birthday: profile.privacy_settings?.show_birthday ?? true,
                show_location: profile.privacy_settings?.show_location ?? true,
                show_status: profile.privacy_settings?.show_status ?? true,
                posts_only_to_followers: profile.privacy_settings?.posts_only_to_followers ?? false
            });
        }
    }, [profile]);

    const toggleProfileLock = () => {
        const newVal = !isPrivate;
        setIsPrivate(newVal);
        if (userDocRef) {
            updateDocumentNonBlocking(userDocRef, { is_private: newVal });
            toast({ title: newVal ? "Profile Locked 🔒" : "Profile Public 🌍", description: newVal ? "Only followers can see your full details." : "Everyone can see your business listings." });
        }
    };

    const toggleField = (key: keyof typeof privacySettings) => {
        const newSettings = { ...privacySettings, [key]: !privacySettings[key] };
        setPrivacySettings(newSettings);
        if (userDocRef) {
            updateDocumentNonBlocking(userDocRef, { privacy_settings: newSettings });
        }
    };

    if (isLoading) return <div className="h-screen flex items-center justify-center bg-background"><Loader2 className="animate-spin text-primary h-10 w-10" /></div>;

    return (
        <div className="container max-w-2xl mx-auto py-12 px-4 pb-32 space-y-8 animate-in fade-in duration-500">
            <header className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full hover:bg-muted"><ArrowLeft /></Button>
                <div>
                    <h1 className="text-4xl font-black italic uppercase tracking-tighter">Privacy Center</h1>
                    <p className="text-sm text-muted-foreground font-medium">Manage your visibility in the Jefis community.</p>
                </div>
            </header>

            <Card className="border-none shadow-2xl bg-gradient-to-br from-indigo-900 via-indigo-950 to-black text-white overflow-hidden rounded-[2.5rem]">
                <CardHeader className="p-10 relative">
                    <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12">
                        <Lock className="h-32 w-32" />
                    </div>
                    <div className="flex items-center justify-between mb-4 relative z-10">
                        <div className="h-14 w-14 rounded-2xl bg-white/10 backdrop-blur-xl flex items-center justify-center">
                            <Lock className="h-8 w-8 text-indigo-400" />
                        </div>
                        <Switch checked={isPrivate} onCheckedChange={toggleProfileLock} className="data-[state=checked]:bg-green-500 scale-125" />
                    </div>
                    <CardTitle className="text-3xl font-black italic uppercase tracking-tighter relative z-10">Private Account</CardTitle>
                    <CardDescription className="text-indigo-200 text-base leading-relaxed relative z-10 mt-2">
                        When enabled, only confirmed followers can see your full bio, hometown, and business listings. Your basic profile remains visible for identity.
                    </CardDescription>
                </CardHeader>
            </Card>

            <Card className="bg-primary/5 border-2 border-dashed border-primary/20 rounded-[2rem]">
                <CardContent className="p-8 flex items-start gap-6">
                    <div className="h-12 w-12 bg-background rounded-2xl flex items-center justify-center shadow-md shrink-0">
                        <Bot className="h-7 w-7 text-primary" />
                    </div>
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <p className="font-black italic uppercase tracking-widest text-primary text-sm">Estel's Tip</p>
                            <Sparkles className="h-3 w-3 text-yellow-500 animate-pulse" />
                        </div>
                        <p className="text-sm text-foreground/80 leading-relaxed font-medium italic">
                            "Hey! Restricting your posts to followers is great for privacy, but if you're looking for more engagement, keeping them public helps more people find your content! 🌿"
                        </p>
                    </div>
                </CardContent>
            </Card>

            <div className="space-y-4">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-3 flex items-center gap-2">
                    <Eye className="h-3 w-3" /> Data Visibility
                </h3>
                <Card className="rounded-[2rem] border-primary/10 shadow-lg overflow-hidden">
                    <CardContent className="p-0 divide-y divide-primary/5">
                        <PrivacyToggle 
                            label="Show Birthday" 
                            description="Let the world celebrate when you were born." 
                            checked={privacySettings.show_birthday} 
                            onChange={() => toggleField('show_birthday')}
                        />
                        <PrivacyToggle 
                            label="Show Locations" 
                            description="Visible in your profile card and search results (City & Hometown)." 
                            checked={privacySettings.show_location} 
                            onChange={() => toggleField('show_location')}
                        />
                        <PrivacyToggle 
                            label="Show Status" 
                            description="Let everyone see your current 'Vibe Check' emoji." 
                            checked={privacySettings.show_status} 
                            onChange={() => toggleField('show_status')}
                        />
                        <PrivacyToggle 
                            label="Restrict Posts" 
                            description="Only authorize followers and people you follow to see your posts." 
                            checked={privacySettings.posts_only_to_followers} 
                            onChange={() => toggleField('posts_only_to_followers')}
                            icon={<Share2 className="h-4 w-4" />}
                        />
                    </CardContent>
                </Card>
            </div>

            <Card className="bg-muted/30 border-none rounded-[2rem] p-4">
                <CardContent className="p-6 flex items-start gap-5">
                    <ShieldCheck className="h-10 w-10 text-green-500 shrink-0" />
                    <div className="space-y-1.5">
                        <p className="font-black italic uppercase tracking-tighter text-lg">Community Security</p>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                            Jefis uses state-of-the-art encryption to ensure your data stays private. Changing these settings updates your security permissions across the entire platform instantly.
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

function PrivacyToggle({ label, description, checked, onChange, icon }: any) {
    return (
        <div className="flex items-center justify-between p-8 hover:bg-muted/30 transition-colors">
            <div className="flex items-start gap-4">
                {icon && <div className="mt-1 text-primary">{icon}</div>}
                <div className="space-y-1">
                    <Label className="text-lg font-bold tracking-tight">{label}</Label>
                    <p className="text-xs text-muted-foreground font-medium">{description}</p>
                </div>
            </div>
            <Switch checked={checked} onCheckedChange={onChange} className="data-[state=checked]:bg-primary" />
        </div>
    );
}
