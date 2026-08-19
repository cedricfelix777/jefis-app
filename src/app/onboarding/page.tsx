'use client';

import React, { useState, useRef } from 'react';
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
    Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { audioManager } from '@/lib/audio-manager';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { TermsOfService } from '@/components/legal/TermsOfService';
import { SafetyDisclaimer } from '@/components/legal/SafetyDisclaimer';

const CATEGORIES = [
    { id: 'life', label: 'Life & Events', icon: '🎟️' },
    { id: 'trade', label: 'Trade & Services', icon: '🛠️' },
    { id: 'fashion', label: 'Fashion & Home', icon: '👗' },
    { id: 'tech', label: 'Electronics & Motors', icon: '📱' }
];

/**
 * @fileOverview High-Fidelity Jefis Onboarding Wizard.
 * Strictly implements the 3-step sequence defined in Doc 32.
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
            
            batch.update(userRef, {
                username: handle.toLowerCase(),
                displayName: displayName || user.displayName,
                profilePictureUrl: photoURL,
                interests: selectedCats,
                city,
                onboardingComplete: true,
                termsAccepted: true,
                termsAcceptedAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            });

            await batch.commit();
            toast({ title: "Protocol Fulfilled! 🚀", description: "Welcome to the GLOBAL DIGITAL COMMUNITY." });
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

    return (
        <div className="fixed inset-0 z-[2000] bg-background flex flex-col items-center justify-center p-4 overflow-hidden">
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary rounded-full blur-[120px]" />
            </div>

            <div className="max-w-xl w-full space-y-12 relative z-10">
                <div className="space-y-4 px-2">
                    <div className="flex justify-between items-end">
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Identity Node Deployment</p>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase">Step {step} of 3</p>
                    </div>
                    <Progress value={(step / 3) * 100} className="h-1.5 bg-muted shadow-inner" />
                </div>

                <AnimatePresence mode="wait">
                    {step === 1 && (
                        <StepCard key="s1" title="Basic Identity" description="Establish your public persona coordinates.">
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

                                <Button className="w-full h-16 rounded-[1.5rem] font-black uppercase italic tracking-widest bg-primary text-white shadow-xl" onClick={nextStep} disabled={!handle || !displayName}>
                                    Establish Node <ChevronRight className="ml-2 h-5 w-5" />
                                </Button>
                            </div>
                        </StepCard>
                    )}

                    {step === 2 && (
                        <StepCard key="s2" title="Location & Roles" description="Define your strategic interests in the marketplace.">
                            <div className="space-y-8 py-6">
                                <div className="space-y-4">
                                    <Label className="text-[10px] font-black uppercase opacity-40 ml-1">Ecosystem Hub</Label>
                                    <div className="grid grid-cols-2 gap-3">
                                        {CATEGORIES.map(c => (
                                            <button 
                                                key={c.id}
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
                                    <Label className="text-[10px] font-black uppercase opacity-40 ml-1">Home Coordinate (City)</Label>
                                    <Input value={city} onChange={e => setCity(e.target.value)} placeholder="e.g. Dar es Salaam" className="h-14 rounded-2xl bg-muted/30 border-none shadow-inner font-bold" />
                                </div>

                                <div className="flex gap-4">
                                    <Button variant="ghost" onClick={() => setStep(1)} className="h-16 w-20 rounded-2xl border-2 border-muted"><ChevronLeft /></Button>
                                    <Button className="flex-1 h-16 rounded-[1.5rem] font-black uppercase italic tracking-widest bg-primary text-white shadow-xl" onClick={nextStep} disabled={selectedCats.length === 0 || !city}>
                                        Sync Preferences <ChevronRight className="ml-2 h-5 w-5" />
                                    </Button>
                                </div>
                            </div>
                        </StepCard>
                    )}

                    {step === 3 && (
                        <StepCard key="s3" title="Ecosystem Compliance" description="Mandatory protocol verification.">
                            <div className="space-y-8 py-4">
                                <Card className="rounded-[2rem] border-2 border-dashed border-primary/20 overflow-hidden bg-muted/5">
                                    <ScrollArea className="h-48 p-6" onScroll={(e: any) => {
                                        const { scrollTop, scrollHeight, clientHeight } = e.target;
                                        if (scrollTop + clientHeight >= scrollHeight - 5) setHasScrolledLegal(true);
                                    }}>
                                        <div className="space-y-8 opacity-60 pointer-events-none">
                                            <TermsOfService />
                                            <SafetyDisclaimer />
                                        </div>
                                    </ScrollArea>
                                </Card>

                                <div className="flex items-center space-x-3 bg-muted/40 p-5 rounded-[1.8rem] border-2 border-transparent">
                                    <Checkbox id="final-terms" checked={agreedToTerms} onCheckedChange={(v) => setAgreedToTerms(!!v)} disabled={!hasScrolledLegal} className="h-6 w-6 rounded-lg" />
                                    <Label htmlFor="final-terms" className="text-[10px] font-bold leading-relaxed cursor-pointer italic">
                                        I Understand and accept the <span className="text-primary uppercase font-black">Protocol Terms</span> & <span className="text-primary uppercase font-black">Safety Disclaimer</span>.
                                    </Label>
                                </div>

                                <div className="flex gap-4">
                                    <Button variant="ghost" onClick={() => setStep(2)} className="h-16 w-20 rounded-2xl border-2 border-muted"><ChevronLeft /></Button>
                                    <Button className="flex-1 h-16 rounded-[1.5rem] font-black uppercase italic tracking-widest bg-primary text-white shadow-xl" onClick={executeFinalSync} disabled={!agreedToTerms || isLoading}>
                                        {isLoading ? <Loader2 className="animate-spin" /> : "Deploy Identity Node"}
                                    </Button>
                                </div>
                            </div>
                        </StepCard>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}

function StepCard({ title, description, children }: any) {
    return (
        <Card className="rounded-[3.5rem] border-none shadow-2xl bg-card/90 backdrop-blur-md overflow-hidden animate-in zoom-in-95 duration-500">
            <CardHeader className="bg-primary/5 p-10 text-center border-b border-dashed">
                <CardTitle className="text-3xl font-black italic uppercase tracking-tighter leading-none mb-2">{title}</CardTitle>
                <CardDescription className="font-medium text-muted-foreground italic px-4">"{description}"</CardDescription>
            </CardHeader>
            <CardContent className="p-10">{children}</CardContent>
        </Card>
    )
}
