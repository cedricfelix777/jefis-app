'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { updateProfile } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Sparkles, Loader2, Save, MapPin, Camera, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { suggestBio } from '@/ai/flows/bio-suggest-flow';
import { cn } from '@/lib/utils';
import { Switch } from '@/components/ui/switch';
import { MediaPicker } from '@/components/MediaPicker';
import { uploadMedia } from '@/lib/media-upload';

export default function FriendlyProfileEditor() {
    const { user, firestore, storage } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();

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
    const [isPickerOpen, setIsPickerOpen] = useState(false);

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
            await updateDoc(userDocRef, { ...formData, privacy_settings: privacySettings, updatedAt: serverTimestamp() });
            toast({ title: "Vibe Saved! ✨" });
            router.back();
        } catch (error) {
            toast({ variant: 'destructive', title: "Sync Failed" });
        } finally {
            setIsSaving(false);
        }
    };

    const handleAvatarMediaReady = async (file: File) => {
        if (!user || !storage || !firestore) return;
        setIsUploading(true);
        try {
            const url = await uploadMedia(file, user.uid, 'image', () => {});
            await updateProfile(user, { photoURL: url });
            if (userDocRef) await updateDoc(userDocRef, { profilePictureUrl: url });
            toast({ title: "Identity Updated! ✨" });
        } catch (error) {
            toast({ variant: 'destructive', title: "Upload Failed" });
        } finally {
            setIsUploading(false);
        }
    };

    const handleHelpMeWrite = async () => {
        setIsGenerating(true);
        try {
            const activity = `User is interested in ${profile?.accountType || 'lifestyle'}. Hobbies: ${formData.hobbies || 'tech'}.`;
            const { suggestion } = await suggestBio({ userActivity: activity });
            setFormData(prev => ({ ...prev, bio_snippet: suggestion }));
            toast({ title: "Estel drafted a bio! 🌿" });
        } catch (error) {
            toast({ variant: 'destructive', title: "Estel is busy thinking!" });
        } finally {
            setIsGenerating(false);
        }
    };

    if (isLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;

    return (
        <div className="container max-w-2xl mx-auto py-8 px-4 pb-24 space-y-8 animate-in fade-in duration-500">
            <div className="flex items-center justify-between">
                <Button variant="ghost" onClick={() => router.back()} className="rounded-full"><ArrowLeft className="mr-2 h-4 w-4" /> Back</Button>
                <Button onClick={handleSave} disabled={isSaving} className="rounded-full shadow-lg px-8 bg-primary text-white">
                    {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4 mr-2" />} Save Vibe
                </Button>
            </div>

            <div className="space-y-8">
                <div className="flex flex-col items-center gap-6">
                    <div className="relative group">
                        <Avatar className="h-32 w-32 border-4 border-primary/10 shadow-xl transition-all">
                            <AvatarImage src={profile?.profilePictureUrl || user?.photoURL} />
                            <AvatarFallback className="text-3xl font-black italic bg-muted">{user?.displayName?.[0]}</AvatarFallback>
                        </Avatar>
                        <button 
                            type="button"
                            onClick={() => setIsPickerOpen(true)}
                            className="absolute -bottom-2 -right-2 h-10 w-10 bg-primary text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-transform z-20"
                        >
                            {isUploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Camera className="h-5 w-5" />}
                        </button>
                        <MediaPicker isOpen={isPickerOpen} onClose={() => setIsPickerOpen(false)} onMediaReady={handleAvatarMediaReady} title="Update Avatar" allowVideo={false} allowQR={false} />
                    </div>
                    <div className="text-center">
                        <h1 className="text-4xl font-black italic uppercase tracking-tighter text-primary">Edit My Vibe</h1>
                        <p className="text-muted-foreground font-medium">Consolidate your identity node.</p>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <Label className="text-xs uppercase font-black opacity-60">My Short Story</Label>
                            <Button variant="ghost" size="sm" className="h-8 text-[11px] font-black text-primary" onClick={handleHelpMeWrite} disabled={isGenerating}>
                                <Sparkles className="h-3 w-3 mr-1.5" /> Help me write
                            </Button>
                        </div>
                        <Textarea value={formData.bio_snippet} onChange={e => setFormData(prev => ({ ...prev, bio_snippet: e.target.value }))} placeholder="What's your story?" className="min-h-[120px] rounded-2xl" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2"><Label>City</Label><Input value={formData.city} onChange={e => setFormData(p => ({...p, city: e.target.value}))} className="rounded-xl h-12" /></div>
                        <div className="space-y-2"><Label>Birthday</Label><Input type="date" value={formData.birth_date} onChange={e => setFormData(p => ({...p, birth_date: e.target.value}))} className="rounded-xl h-12" /></div>
                    </div>

                    <div className="bg-primary/5 rounded-[2rem] p-6 space-y-4 border">
                        <h3 className="text-xs font-black uppercase text-primary/70 mb-4">Privacy Toggles</h3>
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-bold">Show Status Emoji</span>
                            <Switch checked={privacySettings.show_status} onCheckedChange={(v) => setPrivacySettings(p => ({...p, show_status: v}))} />
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-bold">Restrict Posts (Followers Only)</span>
                            <Switch checked={privacySettings.posts_only_to_followers} onCheckedChange={(v) => setPrivacySettings(p => ({...p, posts_only_to_followers: v}))} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
