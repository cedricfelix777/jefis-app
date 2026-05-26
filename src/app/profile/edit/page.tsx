'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { updateProfile } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Sparkles, Loader2, Save, MapPin, Building, Calendar as CalendarIcon, Phone, Heart, Camera, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { suggestBio } from '@/ai/flows/bio-suggest-flow';
import { cn } from '@/lib/utils';
import { Switch } from '@/components/ui/switch';
import { compressImage } from '@/lib/compression';

/**
 * @fileOverview Optimized Profile Editor.
 * Implements write consolidation: collects all UI changes and performs a single
 * batched update to Firestore when the user saves, rather than on every field change.
 */

export default function FriendlyProfileEditor() {
    const { user, firestore, storage } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const userDocRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return doc(firestore, 'users', user.uid);
    }, [user, firestore]);

    const { data: profile, isLoading } = useDoc<any>(userDocRef);

    const [formData, setFormData] = useState({
        bio_snippet: '',
        vibeStatus: '',
        emoji_status: '🌿',
        hometown: '',
        city: '',
        birth_date: '',
        hobbies: '',
        other_contacts: ''
    });

    const [privacySettings, setPrivacySettings] = useState({
        show_birthday: true,
        show_location: true,
        show_status: true,
        posts_only_to_followers: false
    });

    const [isGenerating, setIsGenerating] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (profile) {
            setFormData({
                bio_snippet: profile.bio_snippet || '',
                vibeStatus: profile.vibeStatus || '',
                emoji_status: profile.emoji_status || '🌿',
                hometown: profile.hometown || '',
                city: profile.city || '',
                birth_date: profile.birth_date || '',
                hobbies: profile.hobbies || '',
                other_contacts: profile.other_contacts || ''
            });
            setPrivacySettings({
                show_birthday: profile.privacy_settings?.show_birthday ?? true,
                show_location: profile.privacy_settings?.show_location ?? true,
                show_status: profile.privacy_settings?.show_status ?? true,
                posts_only_to_followers: profile.privacy_settings?.posts_only_to_followers ?? false
            });
        }
    }, [profile]);

    const handleSave = async () => {
        if (!userDocRef) return;
        setIsSaving(true);

        try {
            // Consolidate all updates into a single Firestore write
            await updateDoc(userDocRef, {
                ...formData,
                privacy_settings: privacySettings,
                updatedAt: serverTimestamp()
            });
            
            toast({ title: "Vibe Saved! ✨", description: "Your friendly profile is looking great." });
            router.back();
        } catch (error) {
            toast({ variant: 'destructive', title: "Sync Failed", description: "The ecosystem couldn't archive your changes." });
        } finally {
            setIsSaving(false);
        }
    };

    const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !user || !storage || !firestore) return;

        setIsUploading(true);
        toast({ title: "Uploading Photo... 🌿" });

        try {
            const compressed = await compressImage(file);
            const avatarRef = ref(storage, `avatars/${user.uid}_${Date.now()}.webp`);
            const result = await uploadBytes(avatarRef, compressed.blob);
            const url = await getDownloadURL(result.ref);

            await updateProfile(user, { photoURL: url });
            if (userDocRef) await updateDoc(userDocRef, { profilePictureUrl: url });

            toast({ title: "Profile Photo Updated! ✨" });
        } catch (error) {
            toast({ variant: 'destructive', title: "Upload Failed" });
        } finally {
            setIsUploading(false);
        }
    };

    const handleHelpMeWrite = async () => {
        setIsGenerating(true);
        try {
            const activity = `User is interested in ${profile?.accountType || 'lifestyle'} and wants a warm bio. Their hobbies include ${formData.hobbies || 'tech and community'}.`;
            const { suggestion } = await suggestBio({ userActivity: activity });
            setFormData(prev => ({ ...prev, bio_snippet: suggestion }));
            toast({ title: "Estel drafted a bio for you! 🌿" });
        } catch (error) {
            toast({ variant: 'destructive', title: "Estel is busy thinking! Try again." });
        } finally {
            setIsGenerating(false);
        }
    };

    if (isLoading) return <div className="h-screen flex items-center justify-center bg-background"><Loader2 className="animate-spin text-primary h-10 w-10" /></div>;

    return (
        <div className="container max-w-5xl mx-auto py-8 px-4 pb-24 space-y-8 animate-in fade-in duration-500">
            <div className="flex items-center justify-between">
                <Button variant="ghost" onClick={() => router.back()} className="rounded-full hover:bg-primary/5">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                <Button onClick={handleSave} disabled={isSaving} className="rounded-full shadow-2xl h-12 px-8 gap-2 bg-primary hover:bg-primary/90 text-white">
                    {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    Save Vibe
                </Button>
            </div>

            <div className="grid lg:grid-cols-5 gap-10">
                <div className="lg:col-span-3 space-y-8">
                    <div className="flex flex-col items-center sm:items-start gap-6">
                        <div className="relative group">
                            <Avatar className="h-32 w-32 border-4 border-primary/10 shadow-xl transition-all group-hover:ring-4 group-hover:ring-primary/20">
                                <AvatarImage src={profile?.profilePictureUrl || user?.photoURL} />
                                <AvatarFallback className="text-3xl font-black italic bg-muted">{user?.displayName?.[0]}</AvatarFallback>
                            </Avatar>
                            <button 
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="absolute -bottom-2 -right-2 h-10 w-10 bg-primary text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-transform z-20"
                            >
                                {isUploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Camera className="h-5 w-5" />}
                            </button>
                            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleAvatarUpload} />
                        </div>
                        <div>
                            <h1 className="text-5xl font-black italic uppercase tracking-tighter text-primary">Edit My Vibe</h1>
                            <p className="text-muted-foreground font-medium mt-1">Consolidate your identity in the ecosystem.</p>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="space-y-3">
                            <div className="flex items-center justify-between px-1">
                                <Label className="text-xs uppercase font-black tracking-widest opacity-60">My Short Story</Label>
                                <Button variant="ghost" size="sm" className="h-8 text-[11px] font-black uppercase tracking-tighter gap-1.5 text-primary hover:bg-primary/5" onClick={handleHelpMeWrite} disabled={isGenerating}>
                                    {isGenerating ? <Loader2 className="h-3 w-3 animate-spin"/> : <Sparkles className="h-3 w-3"/>}
                                    Help me write this
                                </Button>
                            </div>
                            <Textarea 
                                value={formData.bio_snippet}
                                onChange={e => setFormData(prev => ({ ...prev, bio_snippet: e.target.value.substring(0, 150) }))}
                                placeholder="What's your story?"
                                className="min-h-[120px] rounded-[1.5rem] bg-muted/40 border-none focus-visible:ring-2 focus-visible:ring-primary/20 text-lg p-5"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                            <div className="space-y-3">
                                <Label className="text-[10px] uppercase font-black tracking-widest opacity-60 px-1">Hobbies</Label>
                                <Input value={formData.hobbies} onChange={e => setFormData(prev => ({ ...prev, hobbies: e.target.value }))} className="h-12 bg-muted/40 border-none rounded-2xl shadow-inner" />
                            </div>
                            <div className="space-y-3">
                                <Label className="text-[10px] uppercase font-black tracking-widest opacity-60 px-1">Contacts</Label>
                                <Input value={formData.other_contacts} onChange={e => setFormData(prev => ({ ...prev, other_contacts: e.target.value }))} className="h-12 bg-muted/40 border-none rounded-2xl shadow-inner" />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6 pt-4 border-t border-primary/5">
                            <div className="space-y-3">
                                <Label className="text-[10px] uppercase font-black tracking-widest opacity-60 px-1">City</Label>
                                <Input value={formData.city} onChange={e => setFormData(prev => ({ ...prev, city: e.target.value }))} className="h-12 bg-muted/40 border-none rounded-2xl shadow-inner" />
                            </div>
                            <div className="space-y-3">
                                <Label className="text-[10px] uppercase font-black tracking-widest opacity-60 px-1">Birthday</Label>
                                <Input type="date" value={formData.birth_date} onChange={e => setFormData(prev => ({ ...prev, birth_date: e.target.value }))} className="h-12 bg-muted/40 border-none rounded-2xl shadow-inner" />
                            </div>
                        </div>

                        <div className="bg-primary/5 rounded-[2rem] p-6 space-y-4 border border-primary/10">
                            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-primary/70 mb-4 px-1">Visibility Toggles</h3>
                            <div className="flex items-center justify-between bg-background/50 p-3 rounded-2xl">
                                <span className="text-sm font-bold">Show Status Emoji</span>
                                <Switch checked={privacySettings.show_status} onCheckedChange={(v) => setPrivacySettings(p => ({...p, show_status: v}))} />
                            </div>
                            <div className="flex items-center justify-between bg-background/50 p-3 rounded-2xl">
                                <div className="space-y-0.5">
                                    <span className="text-sm font-bold block">Restrict Posts</span>
                                    <p className="text-[10px] text-muted-foreground uppercase font-black opacity-60">Followers only mode</p>
                                </div>
                                <Switch checked={privacySettings.posts_only_to_followers} onCheckedChange={(v) => setPrivacySettings(p => ({...p, posts_only_to_followers: v}))} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
