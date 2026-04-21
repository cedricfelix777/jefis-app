
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc, serverTimestamp } from 'firebase/firestore';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Lock, ShieldCheck, Eye, EyeOff, Users, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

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
    const [privacyMap, setPrivacyMap] = useState({
        show_dob: true,
        show_location: true,
        show_hometown: true
    });

    useEffect(() => {
        if (profile) {
            setIsPrivate(profile.is_private_profile || false);
            setPrivacyMap({
                show_dob: profile.privacy_map?.show_dob ?? true,
                show_location: profile.privacy_map?.show_location ?? true,
                show_hometown: profile.privacy_map?.show_hometown ?? true
            });
        }
    }, [profile]);

    const toggleProfileLock = () => {
        const newVal = !isPrivate;
        setIsPrivate(newVal);
        if (userDocRef) {
            updateDocumentNonBlocking(userDocRef, { is_private_profile: newVal });
            toast({ title: newVal ? "Profile Locked 🔒" : "Profile Public 🌍" });
        }
    };

    const toggleField = (key: keyof typeof privacyMap) => {
        const newMap = { ...privacyMap, [key]: !privacyMap[key] };
        setPrivacyMap(newMap);
        if (userDocRef) {
            updateDocumentNonBlocking(userDocRef, { privacy_map: newMap });
        }
    };

    if (isLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;

    return (
        <div className="container max-w-2xl mx-auto py-12 px-4 pb-24 space-y-8">
            <header className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full"><ArrowLeft /></Button>
                <div>
                    <h1 className="text-3xl font-black italic uppercase tracking-tighter">Privacy Center</h1>
                    <p className="text-sm text-muted-foreground">Manage who can see your information.</p>
                </div>
            </header>

            <Card className="border-none shadow-lg bg-gradient-to-br from-indigo-900 to-indigo-950 text-white overflow-hidden">
                <CardHeader className="p-8">
                    <div className="flex items-center justify-between mb-2">
                        <Lock className="h-10 w-10 opacity-50" />
                        <Switch checked={isPrivate} onCheckedChange={toggleProfileLock} className="data-[state=checked]:bg-green-500" />
                    </div>
                    <CardTitle className="text-2xl">Private Account</CardTitle>
                    <CardDescription className="text-indigo-200">
                        When enabled, only followers can see your listings, bio, and activity.
                    </CardDescription>
                </CardHeader>
            </Card>

            <div className="space-y-4">
                <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1 flex items-center gap-2">
                    <Eye className="h-3 w-3" /> Field Visibility
                </h3>
                <Card>
                    <CardContent className="p-0 divide-y">
                        <PrivacyToggle 
                            label="Show Birthday" 
                            description="Let others know when to celebrate with you." 
                            checked={privacyMap.show_dob} 
                            onChange={() => toggleField('show_dob')}
                        />
                        <PrivacyToggle 
                            label="Show Current City" 
                            description="Visible in your profile card and search results." 
                            checked={privacyMap.show_location} 
                            onChange={() => toggleField('show_location')}
                        />
                        <PrivacyToggle 
                            label="Show Hometown" 
                            description="Share your roots with the community." 
                            checked={privacyMap.show_hometown} 
                            onChange={() => toggleField('show_hometown')}
                        />
                    </CardContent>
                </Card>
            </div>

            <Card className="bg-muted/30 border-2 border-dashed border-muted-foreground/20">
                <CardContent className="p-6 flex items-start gap-4">
                    <ShieldCheck className="h-6 w-6 text-green-500 shrink-0 mt-1" />
                    <div className="space-y-1">
                        <p className="font-bold text-sm">Community Security</p>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            We use advanced encryption and strict security rules to ensure your data stays private. You can change these settings at any time and they will reflect immediately across the app.
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

function PrivacyToggle({ label, description, checked, onChange }: any) {
    return (
        <div className="flex items-center justify-between p-6">
            <div className="space-y-0.5">
                <Label className="text-sm font-bold">{label}</Label>
                <p className="text-[10px] text-muted-foreground">{description}</p>
            </div>
            <Switch checked={checked} onCheckedChange={onChange} />
        </div>
    );
}
