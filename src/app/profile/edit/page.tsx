
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { updateProfile } from 'firebase/auth';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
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
        show_status: true
    });

    const [isGenerating, setIsGenerating] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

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
                show_status: profile.privacy_settings?.show_status ?? true
            });
        }
    }, [profile]);

    const handleSave = async () => {
        if (!userDocRef) return;
        updateDocumentNonBlocking(userDocRef, {
            ...formData,
            privacy_settings: privacySettings,
            updatedAt: serverTimestamp()
        });
        toast({ title: "Vibe Saved! ✨", description: "Your friendly profile is looking great." });
        router.back();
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

            // Update Auth Profile
            await updateProfile(user, { photoURL: url });

            // Update Firestore Document
            if (userDocRef) {
                await updateDoc(userDocRef, { profilePictureUrl: url });
            }

            toast({ title: "Profile Photo Updated! ✨" });
        } catch (error) {
            console.error(error);
            toast({ variant: 'destructive', title: "Upload Failed", description: "Could not update your photo." });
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
        <div className="container max-w-5xl mx-auto py-8 px-4 pb-24 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between">
                <Button variant="ghost" onClick={() => router.back()} className="rounded-full hover:bg-primary/5">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                <Button onClick={handleSave} className="rounded-full shadow-2xl h-12 px-8 gap-2 bg-primary hover:bg-primary/90 text-white">
                    <Save className="h-4 w-4" /> Save Vibe
                </Button>
            </div>

            <div className="grid lg:grid-cols-5 gap-10">
                {/* Editor Side */}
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
                            <input 
                                type="file" 
                                ref={fileInputRef} 
                                className="hidden" 
                                accept="image/*" 
                                onChange={handleAvatarUpload} 
                            />
                        </div>
                        <div>
                            <h1 className="text-5xl font-black italic uppercase tracking-tighter text-primary">Edit My Vibe</h1>
                            <p className="text-muted-foreground font-medium mt-1">Personalize how the community sees you.</p>
                        </div>
                    </div>

                    <div className="space-y-6">
                        {/* Bio Section */}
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
                            <p className="text-[10px] text-right font-bold opacity-30 px-2">{formData.bio_snippet.length}/150</p>
                        </div>

                        {/* Hobby & Interests */}
                        <div className="space-y-3">
                             <Label className="text-[10px] uppercase font-black tracking-widest opacity-60 px-1">Hobbies & Interests</Label>
                             <div className="relative">
                                <Heart className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/40" />
                                <Input 
                                    value={formData.hobbies}
                                    onChange={e => setFormData(prev => ({ ...prev, hobbies: e.target.value }))}
                                    placeholder="e.g. Hiking, Tech Repair, Gaming..."
                                    className="h-12 pl-11 bg-muted/40 border-none rounded-2xl shadow-inner"
                                />
                             </div>
                        </div>

                        {/* Contacts */}
                        <div className="space-y-3">
                             <Label className="text-[10px] uppercase font-black tracking-widest opacity-60 px-1">Other Contact Info</Label>
                             <div className="relative">
                                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/40" />
                                <Input 
                                    value={formData.other_contacts}
                                    onChange={e => setFormData(prev => ({ ...prev, other_contacts: e.target.value }))}
                                    placeholder="Secondary WhatsApp, Social handle etc."
                                    className="h-12 pl-11 bg-muted/40 border-none rounded-2xl shadow-inner"
                                />
                             </div>
                        </div>

                        {/* Vibe Grid */}
                        <div className="grid grid-cols-3 gap-4">
                            <div className="space-y-3 col-span-1">
                                <Label className="text-[10px] uppercase font-black tracking-widest opacity-60 px-1">Emoji</Label>
                                <Input 
                                    value={formData.emoji_status}
                                    onChange={e => setFormData(prev => ({ ...prev, emoji_status: e.target.value }))}
                                    className="h-14 text-center text-2xl bg-muted/40 border-none rounded-2xl shadow-inner"
                                />
                            </div>
                            <div className="space-y-3 col-span-2">
                                <Label className="text-[10px] uppercase font-black tracking-widest opacity-60 px-1">Current Vibe</Label>
                                <Input 
                                    value={formData.vibeStatus}
                                    onChange={e => setFormData(prev => ({ ...prev, vibeStatus: e.target.value }))}
                                    placeholder="e.g. Chasing deals!"
                                    className="h-14 bg-muted/40 border-none rounded-2xl shadow-inner font-bold"
                                />
                            </div>
                        </div>

                        {/* Location Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-primary/5">
                            <div className="space-y-3">
                                <Label className="text-[10px] uppercase font-black tracking-widest opacity-60 px-1">City</Label>
                                <div className="relative">
                                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/40" />
                                    <Input 
                                        value={formData.city}
                                        onChange={e => setFormData(prev => ({ ...prev, city: e.target.value }))}
                                        placeholder="Current city..."
                                        className="h-12 pl-11 bg-muted/40 border-none rounded-2xl shadow-inner"
                                    />
                                </div>
                            </div>
                            <div className="space-y-3">
                                <Label className="text-[10px] uppercase font-black tracking-widest opacity-60 px-1">Hometown</Label>
                                <div className="relative">
                                    <Building className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/40" />
                                    <Input 
                                        value={formData.hometown}
                                        onChange={e => setFormData(prev => ({ ...prev, hometown: e.target.value }))}
                                        placeholder="Original home..."
                                        className="h-12 pl-11 bg-muted/40 border-none rounded-2xl shadow-inner"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3 pt-2">
                            <Label className="text-[10px] uppercase font-black tracking-widest opacity-60 px-1">Birthday</Label>
                            <div className="relative">
                                <CalendarIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/40" />
                                <Input 
                                    type="date"
                                    value={formData.birth_date}
                                    onChange={e => setFormData(prev => ({ ...prev, birth_date: e.target.value }))}
                                    className="h-12 pl-11 bg-muted/40 border-none rounded-2xl shadow-inner"
                                />
                            </div>
                        </div>

                        {/* Visibility Toggles */}
                        <div className="bg-primary/5 rounded-[2rem] p-6 space-y-4 border border-primary/10">
                            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-primary/70 mb-4 px-1">Visibility Toggles</h3>
                            <div className="flex items-center justify-between bg-background/50 p-3 rounded-2xl">
                                <span className="text-sm font-bold">Show Status Emoji</span>
                                <Switch checked={privacySettings.show_status} onCheckedChange={(v) => setPrivacySettings(p => ({...p, show_status: v}))} />
                            </div>
                            <div className="flex items-center justify-between bg-background/50 p-3 rounded-2xl">
                                <span className="text-sm font-bold">Show Locations</span>
                                <Switch checked={privacySettings.show_location} onCheckedChange={(v) => setPrivacySettings(p => ({...p, show_location: v}))} />
                            </div>
                            <div className="flex items-center justify-between bg-background/50 p-3 rounded-2xl">
                                <span className="text-sm font-bold">Show Birthday</span>
                                <Switch checked={privacySettings.show_birthday} onCheckedChange={(v) => setPrivacySettings(p => ({...p, show_birthday: v}))} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Preview Side */}
                <div className="lg:col-span-2 space-y-6 lg:sticky lg:top-40 h-fit">
                    <Label className="text-xs uppercase font-black tracking-widest opacity-60 flex items-center gap-2 px-1">
                        <Sparkles className="h-3 w-3 text-primary" /> Live Card Preview
                    </Label>
                    <Card className="rounded-[3rem] overflow-hidden border-none shadow-2xl bg-gradient-to-br from-background to-primary/5 ring-4 ring-primary/5">
                        <CardHeader className="p-10 text-center border-b border-primary/5">
                            <Avatar className="h-28 w-28 mx-auto mb-6 border-4 border-background shadow-2xl">
                                <AvatarImage src={profile?.profilePictureUrl || user?.photoURL} />
                                <AvatarFallback className="text-3xl font-black italic">{profile?.displayName?.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <h2 className="text-3xl font-black italic uppercase tracking-tighter">{profile?.displayName || 'Your Name'}</h2>
                            
                            {privacySettings.show_status && (
                                <div className="mt-3 inline-flex items-center gap-2 bg-background/80 backdrop-blur-md border border-primary/10 px-4 py-1.5 rounded-full shadow-sm animate-in zoom-in-95">
                                    <span className="text-xl">{formData.emoji_status}</span>
                                    <span className="font-bold text-[10px] uppercase tracking-wider text-primary">{formData.vibeStatus || 'Vibe pending...'}</span>
                                </div>
                            )}
                        </CardHeader>
                        <CardContent className="p-10 space-y-8">
                            <p className={cn("text-center text-lg italic leading-relaxed", !formData.bio_snippet && "opacity-20")}>
                                {formData.bio_snippet ? `"${formData.bio_snippet}"` : "Waiting for your story..."}
                            </p>
                            
                            {formData.hobbies && (
                                <div className="bg-primary/5 p-4 rounded-2xl text-center">
                                     <p className="text-[9px] font-black uppercase text-primary/60 mb-1">Passions</p>
                                     <p className="text-sm font-bold">{formData.hobbies}</p>
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-4">
                                <div className={cn("p-5 rounded-[2rem] bg-background/60 border border-primary/5 text-center shadow-sm transition-opacity", !privacySettings.show_location && "opacity-20")}>
                                    <MapPin className="h-5 w-5 mx-auto mb-1.5 text-primary opacity-50"/>
                                    <p className="text-[10px] font-black uppercase opacity-40 mb-1">City</p>
                                    <p className="font-bold text-xs truncate uppercase tracking-tighter">{formData.city || '???'}</p>
                                </div>
                                <div className={cn("p-5 rounded-[2rem] bg-background/60 border border-primary/5 text-center shadow-sm transition-opacity", !privacySettings.show_location && "opacity-20")}>
                                    <Building className="h-5 w-5 mx-auto mb-1.5 text-primary opacity-50"/>
                                    <p className="text-[10px] font-black uppercase opacity-40 mb-1">Home</p>
                                    <p className="font-bold text-xs truncate uppercase tracking-tighter">{formData.hometown || '???'}</p>
                                </div>
                            </div>

                            {privacySettings.show_birthday && formData.birth_date && (
                                <div className="bg-primary/5 p-4 rounded-full border border-primary/10 flex items-center justify-center gap-3 animate-in fade-in duration-1000">
                                    <Sparkles className="h-4 w-4 text-primary animate-pulse" />
                                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Born: {formData.birth_date}</span>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
