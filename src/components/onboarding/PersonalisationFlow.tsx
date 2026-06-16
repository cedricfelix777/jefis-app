'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc, writeBatch, serverTimestamp, setDoc } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  User, 
  Camera, 
  MapPin, 
  Sparkles, 
  Smartphone, 
  Gamepad2, 
  ShoppingBag, 
  Briefcase, 
  Car, 
  Shirt, 
  Home, 
  Monitor,
  Bell,
  Clock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Zap,
  ArrowRight,
  ShieldCheck,
  Building
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { AnimatePresence, motion } from 'framer-motion';
import Image from 'next/image';

/**
 * @fileOverview Personalisation Onboarding Flow for Jefis.
 * Updated to include Professional Identity nodes and robust error handling.
 */

type Step = 1 | 2 | 3 | 4;

const INTERESTS = [
  { id: 'phones', label: 'Phones & Gadgets', icon: <Smartphone className="h-5 w-5" /> },
  { id: 'computers', label: 'Computers & Laptops', icon: <Monitor className="h-5 w-5" /> },
  { id: 'cars', label: 'Cars & Transport', icon: <Car className="h-5 w-5" /> },
  { id: 'fashion', label: 'Fashion & Style', icon: <Shirt className="h-5 w-5" /> },
  { id: 'property', label: 'Home & Property', icon: <Home className="h-5 w-5" /> },
  { id: 'gaming', label: 'Gaming', icon: <Gamepad2 className="h-5 w-5" /> },
  { id: 'shopping', label: 'General Shopping', icon: <ShoppingBag className="h-5 w-5" /> },
  { id: 'business', label: 'Business Networking', icon: <Briefcase className="h-5 w-5" /> },
];

const PROFESSIONS = [
    "Student", "Software Developer", "Designer", "Doctor", "Teacher", 
    "Entrepreneur", "Engineer", "Accountant", "Lawyer", "Artist", 
    "Content Creator", "Mechanic", "Driver", "Chef", "Nurse", 
    "Sales & Marketing", "Journalist", "Architect", "Researcher", "Other"
];

export function PersonalisationFlow() {
  const firebase = useFirebase();
  const { toast } = useToast();
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // Form State
  const [displayName, setDisplayName] = useState('');
  const [city, setCity] = useState('');
  const [photoURL, setPhotoURL] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [notificationMode, setNotificationMode] = useState<'smart' | 'all'>('smart');
  const [dailyDigest, setDailyDigest] = useState(false);
  const [accountType, setAccountType] = useState<'buyer' | 'seller' | 'gamer' | 'social' | null>(null);
  
  // Professional State
  const [profession, setProfession] = useState('');
  const [customProfession, setCustomProfession] = useState('');
  const [workplace, setWorkplace] = useState('');
  const [workCity, setWorkCity] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const personalisationRef = useMemoFirebase(() => {
    if (!firebase?.user || !firebase?.firestore) return null;
    return doc(firebase.firestore, 'users', firebase.user.uid, 'onboarding', 'personalisation');
  }, [firebase?.user, firebase?.firestore]);

  const { data: record, isLoading: isChecking } = useDoc(personalisationRef);

  useEffect(() => {
    setIsMounted(true);
    if (firebase?.user?.displayName) setDisplayName(firebase.user.displayName);
    if (firebase?.user?.photoURL) setPhotoURL(firebase.user.photoURL);
  }, [firebase?.user]);

  if (process.env.NEXT_PUBLIC_SKIP_ONBOARDING === 'true') {
    return null;
  }

  if (!isMounted || isChecking || record?.personalisationComplete || !firebase?.user) {
    return null;
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !firebase?.user || !firebase?.storage) return;

    if (file.size > 5 * 1024 * 1024) {
      toast({ variant: 'destructive', title: "File too large", description: "Avatars are capped at 5MB." });
      return;
    }

    const storageRef = ref(firebase.storage, `users/${firebase.user.uid}/avatar/profile.jpg`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on('state_changed', 
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setUploadProgress(progress);
      }, 
      (error) => {
        toast({ variant: 'destructive', title: "Upload Failed" });
        setUploadProgress(0);
      }, 
      async () => {
        const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
        setPhotoURL(downloadURL);
        setUploadProgress(0);
        toast({ title: "Photo Synced! 📸" });
      }
    );
  };

  const toggleInterest = (id: string) => {
    setSelectedInterests(prev => {
      if (prev.includes(id)) return prev.filter(i => i !== id);
      if (prev.length >= 4) {
        toast({ variant: 'destructive', title: "Limit Reached", description: "Select up to 4 primary interests." });
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleFinish = async () => {
    if (!firebase?.user || !firebase?.firestore) return;
    setIsLoading(true);

    try {
      const batch = writeBatch(firebase.firestore);
      const userRef = doc(firebase.firestore, 'users', firebase.user.uid);
      const prefsRef = doc(firebase.firestore, 'users', firebase.user.uid, 'preferences', 'settings');
      const onboardRef = doc(firebase.firestore, 'users', firebase.user.uid, 'onboarding', 'personalisation');

      const finalProfession = profession === 'Other' ? customProfession : profession;

      batch.update(userRef, {
        displayName,
        photoURL,
        city,
        profession: finalProfession,
        workplace,
        workCity,
        accountType: accountType || 'buyer',
        profileSetupAt: serverTimestamp(),
      });

      batch.set(prefsRef, {
        interests: selectedInterests,
        notificationMode,
        dailyDigest,
        updatedAt: serverTimestamp(),
      });

      batch.set(onboardRef, {
        personalisationComplete: true,
        completedAt: serverTimestamp(),
      });

      await batch.commit();
      toast({ title: `Welcome to Jefis, ${displayName}! 🎉` });
      router.push('/');
    } catch (error) {
      toast({ variant: 'destructive', title: "Sync Error", description: "Couldn't save — please check your connection." });
    } finally {
      setIsLoading(false);
    }
  };

  const progressValue = (currentStep / 4) * 100;

  return (
    <div className="fixed inset-0 z-[10001] flex items-center justify-center bg-background p-4 md:p-6 overflow-hidden">
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary rounded-full blur-[120px]" />
      </div>

      <div className="max-w-xl w-full space-y-8 relative z-10">
        <div className="space-y-4">
          <div className="flex justify-between items-end px-2">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Identity Node Configuration</p>
            <p className="text-xs font-bold text-muted-foreground uppercase">Step {currentStep} of 4</p>
          </div>
          <Progress value={progressValue} className="h-1.5 bg-muted shadow-inner" />
        </div>

        <AnimatePresence mode="wait">
          {currentStep === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <StepCard title="Identity Setup" description="Configure your public persona in the ecosystem.">
                <ScrollArea className="h-[40vh] pr-4">
                    <div className="space-y-8 py-4">
                        <div className="flex flex-col items-center gap-4">
                            <AvatarSetup url={photoURL} onClick={() => fileInputRef.current?.click()} isUploading={uploadProgress > 0} />
                            <input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60 text-center">Visual ID</p>
                        </div>

                        <div className="space-y-6">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Full Identity Name</Label>
                                <Input value={displayName} onChange={e => setDisplayName(e.target.value.substring(0, 30))} placeholder="e.g. John Doe" className="h-12 rounded-xl bg-muted/30 border-none shadow-inner font-bold" />
                            </div>
                            
                            <div className="grid sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Primary City</Label>
                                    <Select value={city} onValueChange={setCity}>
                                        <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-none shadow-inner font-bold"><SelectValue placeholder="Select" /></SelectTrigger>
                                        <SelectContent className="rounded-xl">
                                            {['Dar es Salaam', 'Mwanza', 'Arusha', 'Dodoma', 'Mbeya', 'Zanzibar', 'Other'].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60 flex items-center justify-between">
                                        Profession <span className="text-[8px] opacity-40 font-bold lowercase">Optional</span>
                                    </Label>
                                    <Select value={profession} onValueChange={setProfession}>
                                        <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-none shadow-inner font-bold"><SelectValue placeholder="What do you do?" /></SelectTrigger>
                                        <SelectContent className="rounded-xl">
                                            {PROFESSIONS.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            {profession === 'Other' && (
                                <div className="space-y-2 animate-in slide-in-from-top-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Describe your profession</Label>
                                    <Input value={customProfession} onChange={e => setCustomProfession(e.target.value)} placeholder="e.g. Gemstone Specialist" className="h-12 rounded-xl bg-muted/30 border-none shadow-inner font-bold" />
                                </div>
                            )}

                            <div className="space-y-4 pt-4 border-t border-dashed">
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60 flex items-center justify-between">
                                        Where do you work/study? <span className="text-[8px] opacity-40 font-bold lowercase">Optional</span>
                                    </Label>
                                    <div className="flex flex-col sm:flex-row gap-4">
                                        <div className="flex-1 relative">
                                            <Building className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground opacity-40" />
                                            <Input value={workplace} onChange={e => setWorkplace(e.target.value)} placeholder="e.g. UDSM, Google" className="pl-10 h-12 rounded-xl bg-muted/30 border-none shadow-inner" />
                                        </div>
                                        <div className="sm:w-1/3 relative">
                                            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground opacity-40" />
                                            <Input value={workCity} onChange={e => setWorkCity(e.target.value)} placeholder="City" className="pl-10 h-12 rounded-xl bg-muted/30 border-none shadow-inner" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </ScrollArea>
                <div className="flex gap-3 pt-6 border-t">
                  <Button variant="ghost" onClick={() => setCurrentStep(2)} className="flex-1 rounded-xl h-12 uppercase text-[10px] font-black tracking-widest opacity-40">Skip</Button>
                  <Button disabled={!displayName || !city} onClick={() => setCurrentStep(2)} className="flex-1 rounded-xl h-12 font-black uppercase italic tracking-tighter shadow-lg">Confirm Node</Button>
                </div>
              </StepCard>
            </motion.div>
          )}

          {currentStep === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <StepCard title="Personalize Experience" description="Select 1-4 interests to prioritize your feed content.">
                <div className="grid grid-cols-2 gap-3 py-6">
                  {INTERESTS.map(interest => (
                    <button key={interest.id} onClick={() => toggleInterest(interest.id)} className={cn("flex items-center gap-3 p-4 rounded-2xl border-2 transition-all text-left group", selectedInterests.includes(interest.id) ? "bg-primary/5 border-primary shadow-sm" : "bg-muted/10 border-transparent hover:border-primary/20")}>
                      <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center shrink-0 shadow-inner", selectedInterests.includes(interest.id) ? "bg-primary text-white" : "bg-background text-muted-foreground")}>{interest.icon}</div>
                      <span className={cn("text-[10px] font-black uppercase tracking-tight leading-tight", selectedInterests.includes(interest.id) ? "text-primary" : "text-muted-foreground")}>{interest.label}</span>
                    </button>
                  ))}
                </div>
                <div className="flex gap-3">
                  <Button variant="ghost" onClick={() => setCurrentStep(3)} className="flex-1 rounded-xl h-12 uppercase text-[10px] font-black tracking-widest opacity-40">Skip</Button>
                  <Button disabled={selectedInterests.length === 0} onClick={() => setCurrentStep(3)} className="flex-1 rounded-xl h-12 font-black uppercase italic tracking-tighter shadow-lg">Sync Interests</Button>
                </div>
              </StepCard>
            </motion.div>
          )}

          {currentStep === 3 && (
            <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <StepCard title="Alert Bandwidth" description="Choose how Jefis broadcasts alerts to your node.">
                <div className="space-y-6 py-6">
                    <div className="grid gap-4">
                        <NotificationOption active={notificationMode === 'smart'} onClick={() => setNotificationMode('smart')} icon={<Zap className="h-5 w-5" />} title="Smart Mode" desc="Critical deals and messages only." />
                        <NotificationOption active={notificationMode === 'all'} onClick={() => setNotificationMode('all')} icon={<Bell className="h-5 w-5" />} title="Broadcast" desc="Full real-time ecosystem activity." />
                    </div>
                    <div className="p-6 rounded-[2rem] bg-muted/20 border-2 border-dashed flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <Clock className="h-5 w-5 text-primary" />
                            <div><p className="text-sm font-bold">Daily Digest</p><p className="text-[10px] font-black uppercase opacity-40">Ecosystem wrap at 8AM</p></div>
                        </div>
                        <Switch checked={dailyDigest} onCheckedChange={setDailyDigest} />
                    </div>
                </div>
                <div className="flex gap-3">
                  <Button variant="ghost" onClick={() => setCurrentStep(4)} className="flex-1 rounded-xl h-12 uppercase text-[10px] font-black tracking-widest opacity-40">Skip</Button>
                  <Button onClick={() => setCurrentStep(4)} className="flex-1 rounded-xl h-12 font-black uppercase italic tracking-tighter shadow-lg">Set Bandwidth</Button>
                </div>
              </StepCard>
            </motion.div>
          )}

          {currentStep === 4 && (
            <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <StepCard title="Ecosystem Role" description="Select your primary objective to optimize your dashboard.">
                <div className="grid gap-4 py-8">
                  <RoleOption active={accountType === 'buyer'} onClick={() => setAccountType('buyer')} icon="🛍️" title="Buyer" desc="Finding deals and services." />
                  <RoleOption active={accountType === 'seller'} onClick={() => setAccountType('seller')} icon="📦" title="Business" desc="Growing commerce presence." />
                  <RoleOption active={accountType === 'gamer'} onClick={() => setAccountType('gamer')} icon="🎮" title="Tactical" desc="Gaming arena and recall mastery." />
                  <RoleOption active={accountType === 'social'} onClick={() => setAccountType('social')} icon="🤝" title="Explorer" desc="Socializing and community vibes." />
                </div>
                <div className="flex flex-col gap-4">
                  <Button disabled={!accountType || isLoading} onClick={handleFinish} className="w-full h-16 rounded-[1.5rem] font-black uppercase italic tracking-widest shadow-2xl bg-primary text-white">
                    {isLoading ? <Loader2 className="animate-spin mr-2" /> : "Deploy Identity Node"}
                  </Button>
                </div>
              </StepCard>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function StepCard({ title, description, children }: { title: string, description: string, children: React.ReactNode }) {
  return (
    <Card className="rounded-[3rem] border-none shadow-[0_40px_80px_-20px_rgba(0,0,0,0.15)] bg-card overflow-hidden border-4 border-background">
      <CardHeader className="bg-primary/5 p-10 text-center border-b border-dashed">
        <CardTitle className="text-2xl font-black italic uppercase tracking-tighter leading-none mb-3">{title}</CardTitle>
        <CardDescription className="text-sm font-medium text-muted-foreground italic px-4">"{description}"</CardDescription>
      </CardHeader>
      <CardContent className="p-8">{children}</CardContent>
    </Card>
  );
}

function AvatarSetup({ url, onClick, isUploading }: { url: string, onClick: () => void, isUploading: boolean }) {
  return (
    <div onClick={onClick} className={cn("h-28 w-28 rounded-full border-4 border-primary/10 bg-muted flex items-center justify-center cursor-pointer transition-all hover:scale-105 hover:ring-4 hover:ring-primary/5 relative overflow-hidden", isUploading && "opacity-50 pointer-events-none")}>
      {url ? <Image src={url} alt="Profile" fill className="object-cover" /> : <User className="h-10 w-10 text-muted-foreground opacity-40" />}
      <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"><Camera className="h-6 w-6 text-white" /></div>
    </div>
  );
}

function NotificationOption({ active, onClick, icon, title, desc }: any) {
  return (
    <button onClick={onClick} className={cn("w-full text-left p-5 rounded-2xl border-2 transition-all flex items-start gap-4 group", active ? "bg-primary/5 border-primary shadow-sm" : "bg-muted/10 border-transparent hover:border-primary/20")}>
      <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center shrink-0 shadow-inner", active ? "bg-primary text-white" : "bg-background text-muted-foreground")}>{icon}</div>
      <div><p className={cn("font-bold text-sm", active ? "text-primary" : "")}>{title}</p><p className="text-[11px] text-muted-foreground font-medium leading-relaxed italic">{desc}</p></div>
    </button>
  );
}

function RoleOption({ active, onClick, icon, title, desc }: any) {
  return (
    <button onClick={onClick} className={cn("w-full text-left p-5 rounded-[1.8rem] border-2 transition-all flex items-center gap-5 group", active ? "bg-primary/5 border-primary shadow-md scale-[1.02]" : "bg-muted/10 border-transparent hover:bg-muted/20")}>
      <span className="text-3xl group-hover:scale-110 transition-transform">{icon}</span>
      <div className="flex-1"><p className={cn("font-black italic uppercase tracking-tighter text-base", active ? "text-primary" : "")}>{title}</p><p className="text-[11px] text-muted-foreground font-medium leading-snug">{desc}</p></div>
      {active && <CheckCircle2 className="h-6 w-6 text-primary animate-in zoom-in" />}
    </button>
  );
}
