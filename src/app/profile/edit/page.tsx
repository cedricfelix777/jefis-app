
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc, serverTimestamp } from 'firebase/firestore';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Sparkles, Loader2, Save, User as UserIcon, Calendar as CalendarIcon, MapPin, Building } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { suggestBio } from '@/ai/flows/bio-suggest-flow';
import { cn } from '@/lib/utils';

export default function FriendlyProfileEditor() {
    const { user, firestore } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();

    const userDocRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return doc(firestore, 'users', user.uid);
    }, [user, firestore]);

    const { data: profile, isLoading } = useDoc<any>(userDocRef);

    const [formData, setFormData] = useState({
        bio: '',
        vibeStatus: '',
        vibeEmoji: '🌿',
        hometown: '',
        city: '',
        birthDate: ''
    });

    const [isGenerating, setIsGenerating] = useState(false);

    useEffect(() => {
        if (profile) {
            setFormData({
                bio: profile.bio || '',
                vibeStatus: profile.vibeStatus || '',
                vibeEmoji: profile.vibeEmoji || '🌿',
                hometown: profile.hometown || '',
                city: profile.city || '',
                birthDate: profile.birthDate || ''
            });
        }
    }, [profile]);

    const handleSave = async () => {
        if (!userDocRef) return;
        updateDocumentNonBlocking(userDocRef, {
            ...formData,
            updatedAt: serverTimestamp()
        });
        toast({ title: "Profile Sparkled! ✨", description: "Your friendly bio has been updated." });
        router.back();
    };

    const handleHelpMeWrite = async () => {
        setIsGenerating(true);
        try {
            const activity = `User is interested in ${profile?.accountType || 'lifestyle'} and enjoys Simu Ze2 community.`;
            const { suggestion } = await suggestBio({ userActivity: activity });
            setFormData(prev => ({ ...prev, bio: suggestion }));
            toast({ title: "Estel suggested a bio! 🌿" });
        } catch (error) {
            toast({ variant: 'destructive', title: "AI is a bit sleepy right now." });
        } finally {
            setIsGenerating(false);
        }
    };

    if (isLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;

    return (
        <div className="container max-w-4xl mx-auto py-8 px-4 pb-24 space-y-8">
            <div className="flex items-center justify-between">
                <Button variant="ghost" onClick={() => router.back()} className="rounded-full">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                <Button onClick={handleSave} className="rounded-full shadow-lg gap-2">
                    <Save className="h-4 w-4" /> Save Vibe
                </Button>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
                {/* Editor Side */}
                <div className="space-y-6">
                    <div>
                        <h1 className="text-4xl font-black italic uppercase tracking-tighter text-primary">Edit My Vibe</h1>
                        <p className="text-muted-foreground">Let the world know who you are in a friendly way.</p>
                    </div>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label className="text-xs uppercase font-black tracking-widest opacity-60">Short Bio</Label>
                                <Button variant="ghost" size="sm" className="h-6 text-[10px] gap-1 text-primary" onClick={handleHelpMeWrite} disabled={isGenerating}>
                                    {isGenerating ? <Loader2 className="h-3 w-3 animate-spin"/> : <Sparkles className="h-3 w-3"/>}
                                    Help me write this
                                </Button>
                            </div>
                            <Textarea 
                                value={formData.bio}
                                onChange={e => setFormData(prev => ({ ...prev, bio: e.target.value.substring(0, 150) }))}
                                placeholder="What's your story?"
                                className="min-h-[100px] rounded-2xl bg-muted/30 border-none focus-visible:ring-1"
                            />
                            <p className="text-[10px] text-right opacity-40">{formData.bio.length}/150</p>
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                            <div className="space-y-2 col-span-1">
                                <Label className="text-[10px] uppercase font-bold opacity-60">Vibe Emoji</Label>
                                <Input 
                                    value={formData.vibeEmoji}
                                    onChange={e => setFormData(prev => ({ ...prev, vibeEmoji: e.target.value }))}
                                    className="text-center text-xl bg-muted/30 border-none rounded-xl"
                                />
                            </div>
                            <div className="space-y-2 col-span-2">
                                <Label className="text-[10px] uppercase font-bold opacity-60">Vibe Check (Status)</Label>
                                <Input 
                                    value={formData.vibeStatus}
                                    onChange={e => setFormData(prev => ({ ...prev, vibeStatus: e.target.value }))}
                                    placeholder="e.g. Feeling lucky!"
                                    className="bg-muted/30 border-none rounded-xl"
                                />
                            </div>
                        </div>

                        <div className="space-y-4 pt-4 border-t">
                            <div className="grid grid-cols-1 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-[10px] uppercase font-bold opacity-60">Where do you call home? (City)</Label>
                                    <Input 
                                        value={formData.city}
                                        onChange={e => setFormData(prev => ({ ...prev, city: e.target.value }))}
                                        placeholder="Dar es Salaam..."
                                        className="bg-muted/30 border-none rounded-xl"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[10px] uppercase font-bold opacity-60">Where are your roots? (Hometown)</Label>
                                    <Input 
                                        value={formData.hometown}
                                        onChange={e => setFormData(prev => ({ ...prev, hometown: e.target.value }))}
                                        placeholder="Arusha..."
                                        className="bg-muted/30 border-none rounded-xl"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[10px] uppercase font-bold opacity-60">When did the world get lucky? (Birthday)</Label>
                                    <Input 
                                        type="date"
                                        value={formData.birthDate}
                                        onChange={e => setFormData(prev => ({ ...prev, birthDate: e.target.value }))}
                                        className="bg-muted/30 border-none rounded-xl"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Preview Side */}
                <div className="space-y-6">
                    <Label className="text-xs uppercase font-black tracking-widest opacity-60 flex items-center gap-2">
                        <Sparkles className="h-3 w-3 text-primary" /> Live Card Preview
                    </Label>
                    <Card className="rounded-[2.5rem] overflow-hidden border-none shadow-2xl bg-gradient-to-br from-background to-primary/5">
                        <CardHeader className="p-8 text-center border-b border-primary/5">
                            <Avatar className="h-24 w-24 mx-auto mb-4 border-4 border-background shadow-lg">
                                <AvatarImage src={profile?.profilePictureUrl} />
                                <AvatarFallback className="text-2xl">{profile?.displayName?.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <h2 className="text-2xl font-black italic uppercase tracking-tighter">{profile?.displayName || 'Your Name'}</h2>
                            <div className="mt-2 inline-flex items-center gap-1 bg-muted/50 px-3 py-1 rounded-full text-xs font-bold">
                                <span>{formData.vibeEmoji}</span>
                                <span>{formData.vibeStatus || 'Vibe pending...'}</span>
                            </div>
                        </CardHeader>
                        <CardContent className="p-8 space-y-6">
                            <p className={cn("text-center leading-relaxed", !formData.bio && "italic opacity-30")}>
                                {formData.bio || "No bio drafted yet. Try the Estel assist button!"}
                            </p>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 rounded-3xl bg-muted/20 border border-primary/5 text-center">
                                    <MapPin className="h-4 w-4 mx-auto mb-1 text-primary opacity-50"/>
                                    <p className="text-[10px] font-black uppercase opacity-40">City</p>
                                    <p className="font-bold text-xs truncate">{formData.city || '???'}</p>
                                </div>
                                <div className="p-4 rounded-3xl bg-muted/20 border border-primary/5 text-center">
                                    <Building className="h-4 w-4 mx-auto mb-1 text-primary opacity-50"/>
                                    <p className="text-[10px] font-black uppercase opacity-40">Hometown</p>
                                    <p className="font-bold text-xs truncate">{formData.hometown || '???'}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <div className="p-6 bg-primary/5 rounded-3xl border-2 border-dashed border-primary/20 text-center">
                        <p className="text-xs font-medium text-primary">Tip: Your listings will also appear below this card on your profile!</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
