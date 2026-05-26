'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc, writeBatch, serverTimestamp, setDoc } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';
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
  ShieldCheck
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import Image from 'next/image';

/**
 * @fileOverview Personalisation Onboarding Flow for Jefis.
 * A 4-step wizard to establish user identity, interests, and preferences.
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

export function PersonalisationFlow() {
  // Temporary Bypass for development/pre-auth phase - Moved to top to prevent hook/module instantiation
  if (process.env.NEXT_PUBLIC_SKIP_ONBOARDING === 'true') {
    return null;
  }

  const { user, firestore, storage } = useFirebase();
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

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Check if personalization is already complete
  const personalisationRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'users', user.uid, 'onboarding', 'personalisation');
  }, [user, firestore]);

  const { data: record, isLoading: isChecking } = useDoc(personalisationRef);

  useEffect(() => {
    setIsMounted(true);
    if (user?.displayName) setDisplayName(user.displayName);
    if (user?.photoURL) setPhotoURL(user.photoURL);
  }, [user]);

  if (!isMounted || isChecking || record?.personalisationComplete) {
    return null;
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user || !storage) return;

    if (file.size > 5 * 1024 * 1024) {
      toast({ variant: 'destructive', title: "File too large", description: "Avatars are capped at 5MB." });
      return;
    }

    const storageRef = ref(storage, `users/${user.uid}/avatar/profile.jpg`);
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
    if (!user || !firestore) return;
    setIsLoading(true);

    try {
      const batch = writeBatch(firestore);
      const userRef = doc(firestore, 'users', user.uid);
      const prefsRef = doc(firestore, 'users', user.uid, 'preferences', 'settings');
      const onboardRef = doc(firestore, 'users', user.uid, 'onboarding', 'personalisation');

      // 1. Update Main Profile
      batch.update(userRef, {
        displayName,
        photoURL,
        city,
        accountType: accountType || 'buyer',
        profileSetupAt: serverTimestamp(),
      });

      // 2. Set Preferences Sub-node
      batch.set(prefsRef, {
        interests: selectedInterests,
        notificationMode,
        dailyDigest,
        updatedAt: serverTimestamp(),
      });

      // 3. Mark Personalisation Complete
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

  const progress = (currentStep / 4) * 100;

  return (
    <div className="fixed inset-0 z-[10001] flex items-center justify-center bg-background p-4 md:p-6 overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary rounded-full blur-[120px]" />
      </div>

      <div className="max-w-xl w-full space-y-8 relative z-10">
        <div className="space-y-4">
          <div className="flex justify-between items-end px-2">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Identity Node Configuration</p>
            <p className="text-xs font-bold text-muted-foreground uppercase">Step {currentStep} of 4</p>
          </div>
          <Progress value={progress} className="h-1.5 bg-muted shadow-inner" />
        </div>

        <AnimatePresence mode="wait">
          {currentStep === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <StepCard 
                title="Let's set up your profile" 
                description="Establish your identity in the Jefis Ecosystem."
              >
                <div className="space-y-8 py-4">
                  <div className="flex flex-col items-center gap-4">
                    <div className="relative group">
                      <AvatarSetup 
                        url={photoURL} 
                        onClick={() => fileInputRef.current?.click()} 
                        isUploading={uploadProgress > 0}
                      />
                      {uploadProgress > 0 && (
                        <div className="absolute -bottom-2 left-0 right-0">
                          <Progress value={uploadProgress} className="h-1" />
                        </div>
                      )}
                    </div>
                    <input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Identity Visualization</p>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Full Identity Name</Label>
                      <Input 
                        value={displayName} 
                        onChange={e => setDisplayName(e.target.value.substring(0, 30))} 
                        placeholder="e.g. John Doe"
                        className="h-14 rounded-2xl bg-muted/30 border-none shadow-inner font-bold text-lg"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest ml-1 opacity-60">Primary Coordinate (City)</Label>
                      <Select value={city} onValueChange={setCity}>
                        <SelectTrigger className="h-14 rounded-2xl bg-muted/30 border-none shadow-inner font-bold">
                          <SelectValue placeholder="Select City" />
                        </SelectTrigger>
                        <SelectContent className="rounded-2xl">
                          {['Dar es Salaam', 'Mwanza', 'Arusha', 'Dodoma', 'Mbeya', 'Zanzibar', 'Other'].map(c => (
                            <SelectItem key={c} value={c}>{c}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
                <div className="flex gap-3 pt-6">
                  <Button variant="ghost" onClick={() => setCurrentStep(2)} className="flex-1 rounded-xl h-12 uppercase text-[10px] font-black tracking-widest opacity-40 hover:opacity-100">Skip for now</Button>
                  <Button disabled={!displayName || !city} onClick={() => setCurrentStep(2)} className="flex-1 rounded-xl h-12 font-black uppercase italic tracking-tighter shadow-lg">Continue Node</Button>
                </div>
              </StepCard>
            </motion.div>
          )}

          {currentStep === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <StepCard 
                title="What brings you to Jefis?" 
                description="Select 1-4 interests to personalize your ecosystem feed."
              >
                <div className="grid grid-cols-2 gap-3 py-6">
                  {INTERESTS.map(interest => (
                    <button
                      key={interest.id}
                      onClick={() => toggleInterest(interest.id)}
                      className={cn(
                        "flex items-center gap-3 p-4 rounded-2xl border-2 transition-all text-left group",
                        selectedInterests.includes(interest.id) 
                          ? "bg-primary/5 border-primary shadow-md" 
                          : "bg-muted/10 border-transparent hover:border-primary/20"
                      )}
                    >
                      <div className={cn(
                        "h-10 w-10 rounded-xl flex items-center justify-center shrink-0 shadow-inner transition-transform group-hover:scale-110",
                        selectedInterests.includes(interest.id) ? "bg-primary text-white" : "bg-background text-muted-foreground"
                      )}>
                        {interest.icon}
                      </div>
                      <span className={cn(
                        "text-[10px] font-black uppercase tracking-tight leading-tight",
                        selectedInterests.includes(interest.id) ? "text-primary" : "text-muted-foreground"
                      )}>
                        {interest.label}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="flex gap-3">
                  <Button variant="ghost" onClick={() => setCurrentStep(3)} className="flex-1 rounded-xl h-12 uppercase text-[10px] font-black tracking-widest opacity-40">Skip for now</Button>
                  <Button 
                    disabled={selectedInterests.length === 0} 
                    onClick={() => setCurrentStep(3)} 
                    className="flex-1 rounded-xl h-12 font-black uppercase italic tracking-tighter shadow-lg"
                  >
                    Sync Interests
                  </Button>
                </div>
              </StepCard>
            </motion.div>
          )}

          {currentStep === 3 && (
            <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <StepCard 
                title="When should Jefis notify you?" 
                description="Tailor your communication bandwidth."
              >
                <div className="space-y-6 py-6">
                  <div className="grid gap-4">
                    <NotificationOption 
                      active={notificationMode === 'smart'} 
                      onClick={() => setNotificationMode('smart')}
                      icon={<Zap className="h-5 w-5" />}
                      title="Smart Alerts"
                      desc="Only critical messages, deal updates, and game alerts."
                    />
                    <NotificationOption 
                      active={notificationMode === 'all'} 
                      onClick={() => setNotificationMode('all')}
                      icon={<Bell className="h-5 w-5" />}
                      title="All Activity"
                      desc="Live updates on likes, comments, and trending marketplace reels."
                    />
                  </div>
                  
                  <div className="p-6 rounded-[2rem] bg-muted/20 border-2 border-dashed flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-background flex items-center justify-center shadow-sm">
                        <Clock className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-bold">Daily Digest</p>
                        <p className="text-[10px] font-black uppercase opacity-40">Sent daily at 8:00 AM</p>
                      </div>
                    </div>
                    <Switch checked={dailyDigest} onCheckedChange={setDailyDigest} />
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button variant="ghost" onClick={() => setCurrentStep(4)} className="flex-1 rounded-xl h-12 uppercase text-[10px] font-black tracking-widest opacity-40">Skip for now</Button>
                  <Button onClick={() => setCurrentStep(4)} className="flex-1 rounded-xl h-12 font-black uppercase italic tracking-tighter shadow-lg">Set Bandwidth</Button>
                </div>
              </StepCard>
            </motion.div>
          )}

          {currentStep === 4 && (
            <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <StepCard 
                title="How will you use Jefis?" 
                description="This optimizes your dashboard for your primary role."
              >
                <div className="grid gap-4 py-8 overflow-y-auto max-h-[45vh] pr-2">
                  <RoleOption 
                    active={accountType === 'buyer'} 
                    onClick={() => setAccountType('buyer')}
                    icon="🛍️"
                    title="Buyer"
                    desc="I'm here to find good deals and discover products."
                  />
                  <RoleOption 
                    active={accountType === 'seller'} 
                    onClick={() => setAccountType('seller')}
                    icon="📦"
                    title="Seller / Business"
                    desc="I want to list products and grow my customer base."
                  />
                  <RoleOption 
                    active={accountType === 'gamer'} 
                    onClick={() => setAccountType('gamer')}
                    icon="🎮"
                    title="Gamer & Explorer"
                    desc="I'm here for the tactical games and community."
                  />
                  <RoleOption 
                    active={accountType === 'social'} 
                    onClick={() => setAccountType('social')}
                    icon="🤝"
                    title="Fun & Interaction"
                    desc="I'm here to have fun, socialize, and make new connections."
                  />
                </div>
                <div className="flex flex-col gap-4">
                  <Button 
                    disabled={!accountType || isLoading} 
                    onClick={handleFinish} 
                    className="w-full h-16 rounded-[1.5rem] font-black uppercase italic tracking-widest shadow-2xl bg-primary text-white"
                  >
                    {isLoading ? <Loader2 className="animate-spin mr-2" /> : "Finalize Ecosystem Node"}
                  </Button>
                  <Button variant="ghost" onClick={() => router.push('/')} className="text-[9px] font-black uppercase tracking-[0.2em] opacity-30 hover:opacity-100">Setup later</Button>
                </div>
              </StepCard>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="text-center opacity-40 flex flex-col items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <span className="text-[9px] font-black uppercase tracking-[0.3em]">Secure Identity Protocol 1.0</span>
        </div>
      </div>
    </div>
  );
}

function StepCard({ title, description, children }: { title: string, description: string, children: React.ReactNode }) {
  return (
    <Card className="rounded-[3rem] border-none shadow-[0_40px_80px_-20px_rgba(0,0,0,0.15)] bg-card overflow-hidden border-4 border-background">
      <CardHeader className="bg-primary/5 p-10 text-center border-b border-dashed">
        <CardTitle className="text-3xl font-black italic uppercase tracking-tighter leading-none mb-3">{title}</CardTitle>
        <CardDescription className="text-sm font-medium text-muted-foreground italic px-4">"{description}"</CardDescription>
      </CardHeader>
      <CardContent className="p-8">
        {children}
      </CardContent>
    </Card>
  );
}

function AvatarSetup({ url, onClick, isUploading }: { url: string, onClick: () => void, isUploading: boolean }) {
  return (
    <div 
      onClick={onClick}
      className={cn(
        "h-28 w-28 rounded-full border-4 border-primary/10 bg-muted flex items-center justify-center cursor-pointer transition-all hover:scale-105 hover:ring-4 hover:ring-primary/5 relative overflow-hidden",
        isUploading && "opacity-50 pointer-events-none"
      )}
    >
      {url ? (
        <Image src={url} alt="Profile" fill className="object-cover" />
      ) : (
        <User className="h-10 w-10 text-muted-foreground opacity-40" />
      )}
      <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
        <Camera className="h-6 w-6 text-white" />
      </div>
    </div>
  );
}

function NotificationOption({ active, onClick, icon, title, desc }: any) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full text-left p-5 rounded-2xl border-2 transition-all flex items-start gap-4 group",
        active ? "bg-primary/5 border-primary shadow-sm" : "bg-muted/10 border-transparent hover:border-primary/20"
      )}
    >
      <div className={cn(
        "h-10 w-10 rounded-xl flex items-center justify-center shrink-0 shadow-inner transition-transform group-hover:scale-110",
        active ? "bg-primary text-white" : "bg-background text-muted-foreground"
      )}>
        {icon}
      </div>
      <div>
        <p className={cn("font-bold text-sm", active ? "text-primary" : "")}>{title}</p>
        <p className="text-[11px] text-muted-foreground font-medium leading-relaxed italic">{desc}</p>
      </div>
    </button>
  );
}

function RoleOption({ active, onClick, icon, title, desc }: any) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full text-left p-5 rounded-[1.8rem] border-2 transition-all flex items-center gap-5 group",
        active ? "bg-primary/5 border-primary shadow-md scale-[1.02]" : "bg-muted/10 border-transparent hover:bg-muted/20"
      )}
    >
      <span className="text-3xl group-hover:scale-110 transition-transform">{icon}</span>
      <div className="flex-1">
        <p className={cn("font-black italic uppercase tracking-tighter text-base", active ? "text-primary" : "")}>{title}</p>
        <p className="text-[11px] text-muted-foreground font-medium leading-snug">{desc}</p>
      </div>
      {active && <CheckCircle2 className="h-6 w-6 text-primary animate-in zoom-in" />}
    </button>
  );
}
