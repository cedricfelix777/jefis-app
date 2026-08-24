'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { doc, writeBatch, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
    Camera, 
    ChevronRight, 
    ChevronLeft, 
    ShieldCheck, 
    Zap, 
    Globe, 
    Sparkles, 
    CheckCircle2,
    Loader2,
    Calendar,
    Activity
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { audioManager } from '@/lib/audio-manager';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { TermsOfService } from '@/components/legal/TermsOfService';
import { SafetyDisclaimer } from '@/components/legal/SafetyDisclaimer';
import { AnimatePresence, motion } from 'framer-motion';

const CATEGORIES = [
    { id: 'life', label: 'Life & Events', icon: '🎟️' },
    { id: 'trade', label: 'Trade & Services', icon: '🛠️' },
    { id: 'fashion', label: 'Fashion & Home', icon: '👗' },
    { id: 'tech', label: 'Electronics & Motors', icon: '📱' }
];

/**
 * @fileOverview High-Fidelity Jefis Onboarding Wizard.
 * Strictly implements the 4-step sequence: Compliance -> Identity -> Preferences -> Details.
 * HARDENED: Resolved Next.js compilation syntax error and improved block balancing.
 */
export default function OnboardingPage() {
    const { user, firestore, storage } = useFirebase() || {};
    const router = useRouter();
    const { toast } = useToast();
    
    const [step, setStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

    // Form State
    const [handle, setHandle] = useState('');
    const [displayName, setDisplayName] = useState(user?.displayName || '');
    const [photoURL, setPhotoURL] = useState(user?.photoURL || '');
    const [selectedCats, setSelectedCats] = useState<string[]>([]);
    const [city, setCity] = useState('');
    const [birthday, setBirthday] = useState('');
    const [vibeStatus, setVibeStatus] = useState('Feeling Inspired 🌿');
    const [agreedToTerms, setAgreedToTerms] = useState(false);
    const [hasScrolledLegal, setHasScrolledLegal] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);

    const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !user || !storage) return;

        const path = `users/${user.uid}/avatar/profile.jpg`;
        const storageRef = ref(storage, path);
        const uploadTask = uploadBytesResumable(storageRef, file);

        uploadTask.on('state_changed', 
            (snap) => setUploadProgress((snap.bytesTransferred / snap.totalBytes) * 100),
            () => toast({ variant: 'destructive', title: "Upload Failed" }),
            async () => {
                const url = await getDownloadURL(uploadTask.snapshot.ref);
                setPhotoURL(url);
                setUploadProgress(0);
                toast({ title: "Visual ID Synced! ✨" });
            }
        );
    };

    const executeFinalSync = async () => {
        if (!user || !firestore) return;
        setIsLoading(true);
        audioManager.vibrate(100);

        try {
            const batch = writeBatch(firestore);
            const userRef = doc(firestore, 'users', user.uid);
            const agreementRef = doc(firestore, 'userAgreements', user.uid);
            
            // 1. Archive User Profile Coordinates
            batch.set(userRef, {
                id: user.uid,
                username: handle.toLowerCase(),
                displayName: displayName || user.displayName,
                profilePictureUrl: photoURL,
                interests: selectedCats,
                city,
                birthday,
                vibeStatus,
                onboardingComplete: true,
                isAnonymous: user.isAnonymous,
                updatedAt: serverTimestamp(),
                createdAt: serverTimestamp()
            }, { merge: true });

            // 2. Archive Compliance Node
            batch.set(agreementRef, {
                userId: user.uid,
                termsAccepted: true,
                disclaimerAccepted: true,
                acceptedAt: serverTimestamp(),
                version: "1.2"
            });

            await batch.commit();
            toast({ title: "Identity Deployed! 🚀", description: "Welcome to the GLOBAL DIGITAL COMMUNITY." });
            router.push('/');
        } catch (e) {
            toast({ variant: 'destructive', title: "Sync Interrupted" });
        } finally {
            setIsLoading(false);
        }
    };

    const nextStep = () => {
        audioManager.vibrate(20);
        setStep(step + 1);
    };

    const prevStep = () => {
        audioManager.vibrate(10);
        setStep(step - 1);
    };

    return (
        <div className="fixed inset-0 z-[2000] bg-background flex flex-col items-center justify-center p-4 overflow-hidden">
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary rounded-full blur-[120px]" />
            </div>

            <div className="max-w-xl w-full space-y-12 relative z-10">
                <div className="space-y-4 px-2">
                    <div className="flex justify-between items-end">
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Identity Configuration</p>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase">Step {step} of 4</p>
                    </div>
                    <Progress value={(step / 4) * 100} className="h-1.5 bg-muted shadow-inner" />
                </div>

                <AnimatePresence mode="wait">
                    {step === 1 && (
                        <motion.div 
                            key="s1"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <StepCard title="Ecosystem Compliance" description="Mandatory protocol verification.">
                                <div className="space-y-8 py-4">
                                    <Card className="rounded-[2rem] border-2 border-dashed border-primary/20 overflow-hidden bg-muted/5">
                                        <ScrollArea className="h-48 p-6" onScroll={(e: any) => {
                                            const { scrollTop, scrollHeight, clientHeight } = e.target;
                                            if (scrollTop + clientHeight >= scrollHeight - 10) setHasScrolledLegal(true);
                                        }}>
                                            <div className="space-y-8 opacity-60 pointer-events-none">
                                                <TermsOfService />
                                                <SafetyDisclaimer />
                                            </div>
                                        </ScrollArea>
                                    </Card>

                                    <div className="flex items-center space-x-3 bg-muted/40 p-5 rounded-[1.8rem] border-2 border-transparent">
                                        <Checkbox id="terms" checked={agreedToTerms} onCheckedChange={(v) => setAgreedToTerms(!!v)} disabled={!hasScrolledLegal} className="h-6 w-6 rounded-lg" />
                                        <Label htmlFor="terms" className="text-[10px] font-bold leading-relaxed cursor-pointer italic">
                                            I Accept the <span className="text-primary uppercase font-black">Protocol Terms</span> & <span className="text-primary uppercase font-black">Safety Disclaimer</span>.
                                        </Label>
                                    </div>

                                    <Button className="w-full h-16 rounded-[1.5rem] font-black uppercase italic tracking-widest bg-primary text-white shadow-xl" onClick={nextStep} disabled={!agreedToTerms}>
                                        Agree & Continue <ChevronRight className="ml-2 h-5 w-5" />
                                    </Button>
                                </div>
                            </StepCard>
                        </motion.div>
                    )}

                    {step === 2 && (
                        <motion.div 
                            key="s2"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <StepCard title="Basic Identity" description="Establish your public persona coordinates.">
                                <div className="flex flex-col items-center gap-8 py-6">
                                    <div className="relative group">
                                        <div className="h-32 w-32 rounded-full border-4 border-primary/20 p-1 relative overflow-hidden bg-muted">
                                            <Avatar className="h-full w-full rounded-full">
                                                <AvatarImage src={photoURL} className="object-cover" />
                                                <AvatarFallback className="bg-transparent text-4xl font-black italic">U</AvatarFallback>
                                            </Avatar>
                                            {uploadProgress > 0 && (
                                                <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-10">
                                                    <Loader2 className="h-8 w-8 animate-spin text-white" />
                                                </div>
                                            )}
                                        </div>
                                        <button 
                                            type="button"
                                            onClick={() => fileInputRef.current?.click()}
                                            className="absolute -bottom-1 -right-1 h-11 w-11 bg-primary text-white rounded-full flex items-center justify-center shadow-2xl border-4 border-background transition-transform active:scale-90"
                                        >
                                            <Camera className="h-5 w-5" />
                                        </button>
                                        <input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                                    </div>

                                    <div className="w-full space-y-5">
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black uppercase opacity-40 ml-1">Ecosystem @Handle</Label>
                                            <div className="relative">
                                                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-primary italic">@</span>
                                                <Input 
                                                    value={handle} 
                                                    onChange={e => setHandle(e.target.value.toLowerCase().replace(/\s/g, ''))} 
                                                    placeholder="unique_handle" 
                                                    className="h-14 pl-10 rounded-2xl bg-muted/30 border-none shadow-inner font-bold text-lg"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black uppercase opacity-40 ml-1">Identity Name</Label>
                                            <Input 
                                                value={displayName} 
                                                onChange={e => setDisplayName(e.target.value)} 
                                                placeholder="John Doe" 
                                                className="h-14 rounded-2xl bg-muted/30 border-none shadow-inner font-bold text-lg"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex gap-4 w-full">
                                        <Button variant="ghost" onClick={prevStep} className="h-16 w-20 rounded-2xl border-2"><ChevronLeft /></Button>
                                        <Button className="flex-1 h-16 rounded-[1.5rem] font-black uppercase italic tracking-widest bg-primary text-white shadow-xl" onClick={nextStep} disabled={!handle || !displayName}>
                                            Establish Node <ChevronRight className="ml-2 h-5 w-5" />
                                        </Button>
                                    </div>
                                </div>
                            </StepCard>
                        </motion.div>
                    )}

                    {step === 3 && (
                        <motion.div 
                            key="s3"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <StepCard title="Regional Presence" description="Select your interests and home city.">
                                <div className="space-y-8 py-6">
                                    <div className="space-y-4">
                                        <Label className="text-[10px] font-black uppercase opacity-40 ml-1">Ecosystem Interests</Label>
                                        <div className="grid grid-cols-2 gap-3">
                                            {CATEGORIES.map(c => (
                                                <button 
                                                    key={c.id}
                                                    type="button"
                                                    onClick={() => setSelectedCats(prev => prev.includes(c.id) ? prev.filter(i => i !== c.id) : [...prev, c.id])}
                                                    className={cn(
                                                        "p-5 rounded-[1.8rem] border-2 transition-all flex flex-col items-center gap-2 group active:scale-95",
                                                        selectedCats.includes(c.id) ? "bg-primary/5 border-primary shadow-md" : "bg-muted/10 border-transparent grayscale opacity-60"
                                                    )}
                                                >
                                                    <span className="text-3xl transition-transform group-hover:scale-110">{c.icon}</span>
                                                    <span className={cn("text-[9px] font-black uppercase tracking-tighter", selectedCats.includes(c.id) && "text-primary")}>{c.label}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase opacity-40 ml-1">Home City</Label>
                                        <Input value={city} onChange={e => setCity(e.target.value)} placeholder="e.g. Dar es Salaam" className="h-14 rounded-2xl bg-muted/30 border-none shadow-inner font-bold" />
                                    </div>

                                    <div className="flex gap-4 w-full">
                                        <Button variant="ghost" onClick={prevStep} className="h-16 w-20 rounded-2xl border-2"><ChevronLeft /></Button>
                                        <Button className="flex-1 h-16 rounded-[1.5rem] font-black uppercase italic tracking-widest bg-primary text-white shadow-xl" onClick={nextStep} disabled={selectedCats.length === 0 || !city}>
                                            Sync Preferences <ChevronRight className="ml-2 h-5 w-5" />
                                        </Button>
                                    </div>
                                </div>
                            </StepCard>
                        </motion.div>
                    )}

                    {step === 4 && (
                        <motion.div 
                            key="s4"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <StepCard title="Final Coordinates" description="Account status and birthday details.">
                                <div className="space-y-8 py-6">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase opacity-40 ml-1">Ecosystem Status</Label>
                                        <div className="relative">
                                            <Activity className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-primary opacity-40" />
                                            <Input 
                                                value={vibeStatus} 
                                                onChange={e => setVibeStatus(e.target.value)} 
                                                placeholder="What's your current vibe?" 
                                                className="h-14 pl-12 rounded-2xl bg-muted/30 border-none shadow-inner font-bold"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase opacity-40 ml-1 flex items-center justify-between">
                                            Birthday Node <span className="text-[8px] opacity-40 font-bold lowercase">Optional</span>
                                        </Label>
                                        <div className="relative">
                                            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary opacity-40" />
                                            <Input 
                                                type="date" 
                                                value={birthday} 
                                                onChange={e => setBirthday(e.target.value)} 
                                                className="h-14 pl-12 rounded-2xl bg-muted/30 border-none shadow-inner font-bold"
                                            />
                                        </div>
                                    </div>

                                    <div className="bg-primary/5 p-6 rounded-[2rem] border-2 border-dashed border-primary/20 flex items-center gap-4">
                                        <Sparkles className="h-6 w-6 text-primary animate-pulse" />
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase leading-relaxed italic">
                                            "Finalizing these coordinates will unlock full access to the Jefis Marketplace and Communities."
                                        </p>
                                    </div>

                                    <div className="flex gap-4 w-full">
                                        <Button variant="ghost" onClick={prevStep} className="h-16 w-20 rounded-2xl border-2"><ChevronLeft /></Button>
                                        <Button 
                                            className="flex-1 h-16 rounded-[1.5rem] font-black uppercase italic tracking-widest bg-primary text-white shadow-xl" 
                                            onClick={executeFinalSync} 
                                            disabled={isLoading}
                                        >
                                            {isLoading ? <Loader2 className="animate-spin" /> : "Deploy Identity Node"}
                                        </Button>
                                    </div>
                                </div>
                            </StepCard>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}

function StepCard({ title, description, children }: any) {
    return (
        <Card className="rounded-[3.5rem] border-none shadow-2xl bg-card/90 backdrop-blur-md overflow-hidden">
            <CardHeader className="bg-primary/5 p-10 text-center border-b border-dashed">
                <CardTitle className="text-3xl font-black italic uppercase tracking-tighter leading-none mb-2">{title}</CardTitle>
                <CardDescription className="font-medium text-muted-foreground italic px-4">"{description}"</CardDescription>
            </CardHeader>
            <CardContent className="p-10">{children}</CardContent>
        </Card>
    );
}
