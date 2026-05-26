'use client';

import React, { useState, useEffect } from 'react';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc, setDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { getToken, getMessaging } from 'firebase/messaging';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Bell, Camera, MapPin, CheckCircle2, Loader2, ShieldCheck, ArrowRight, X, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';

const VAPID_KEY = process.env.NEXT_PUBLIC_VAPID_KEY;

/**
 * @fileOverview Universal Permission Onboarding Flow.
 * Appears once per user to establish communication, hardware, and location nodes.
 */
export function PermissionsFlow() {
  // Temporary Bypass for development/pre-auth phase - Moved to top to prevent hook/module instantiation
  if (process.env.NEXT_PUBLIC_SKIP_ONBOARDING === 'true') {
    return null;
  }

  const { user, firestore, firebaseApp } = useFirebase();
  const [step, setStep] = useState(1);
  const [isFinishing, setIsFinishing] = useState(false);
  const [permissionState, setPermissionState] = useState({
    notifications: false,
    camera: false,
    location: false
  });

  // Security Check: Only show if permissions haven't been recorded yet
  const permissionsRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'users', user.uid, 'onboarding', 'permissions');
  }, [user, firestore]);

  const { data: record, isLoading: isChecking } = useDoc(permissionsRef);

  if (!user || isChecking || record?.completedAt) {
    return null;
  }

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      executeFinalSync();
    }
  };

  const executeFinalSync = async () => {
    setIsFinishing(true);
    try {
      if (permissionsRef) {
        await setDoc(permissionsRef, {
          ...permissionState,
          completedAt: serverTimestamp()
        });
      }
    } catch (e) {
      console.error("Permission sync failed:", e);
    } finally {
      setIsFinishing(false);
    }
  };

  const requestNotifications = async () => {
    try {
      const status = await Notification.requestPermission();
      if (status === 'granted') {
        setPermissionState(prev => ({ ...prev, notifications: true }));
        if (VAPID_KEY && firebaseApp && firestore) {
          const messaging = getMessaging(firebaseApp);
          const token = await getToken(messaging, { vapidKey: VAPID_KEY });
          if (token) {
            await updateDoc(doc(firestore, 'users', user.uid), {
              fcmToken: token,
              lastFCMUpdate: serverTimestamp()
            });
          }
        }
      }
    } catch (e) {
      console.warn("Notification node rejected", e);
    }
    handleNext();
  };

  const requestCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      stream.getTracks().forEach(track => track.stop()); // Instant release
      setPermissionState(prev => ({ ...prev, camera: true }));
    } catch (e) {
      console.warn("Hardware node rejected", e);
    }
    handleNext();
  };

  const requestLocation = async () => {
    try {
      await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
      });
      setPermissionState(prev => ({ ...prev, location: true }));
    } catch (e) {
      console.warn("Location node rejected", e);
    }
    executeFinalSync();
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-background/80 backdrop-blur-2xl p-4 md:p-6 overflow-hidden">
      <div className="max-w-md w-full relative">
        
        {/* Step Indicator */}
        <div className="absolute -top-16 left-0 right-0 flex justify-center gap-3">
            {[1, 2, 3].map(i => (
                <div key={i} className={cn(
                    "h-1.5 rounded-full transition-all duration-700",
                    step === i ? "bg-primary w-12 shadow-lg" : (step > i ? "bg-primary/30 w-6" : "bg-muted w-6")
                )} />
            ))}
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="notifications"
              initial={{ x: 100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -100, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
            >
              <PermissionCard
                icon={<Bell className="h-10 w-10 text-primary" />}
                title="Stay in the Loop"
                description="Get instant alerts when a seller responds to your inquiry, a new reel goes live, or your gaming match starts."
                onAllow={requestNotifications}
                onSkip={handleNext}
              />
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="camera"
              initial={{ x: 100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -100, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
            >
              <PermissionCard
                icon={<Camera className="h-10 w-10 text-primary" />}
                title="Create Better Content"
                description="Used only when you choose to record a reel or take a product photo. We never access your camera in the background."
                onAllow={requestCamera}
                onSkip={handleNext}
              />
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="location"
              initial={{ x: 100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -100, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
            >
              <PermissionCard
                icon={<MapPin className="h-10 w-10 text-primary" />}
                title="Find Sellers Near You"
                description="Used to show marketplace listings close to your area in Dar es Salaam, Mwanza, or Arusha. Never shared with third parties."
                onAllow={requestLocation}
                onSkip={executeFinalSync}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-12 text-center space-y-4">
            <div className="flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-primary/40">
                <ShieldCheck className="h-4 w-4" /> Identity Protocol Active
            </div>
            {isFinishing && (
                <div className="flex items-center justify-center gap-2 animate-in fade-in">
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                    <span className="text-[10px] font-black uppercase text-muted-foreground">Archiving Permissions...</span>
                </div>
            )}
        </div>
      </div>
    </div>
  );
}

function PermissionCard({ icon, title, description, onAllow, onSkip }: any) {
  return (
    <Card className="rounded-[3.5rem] border-none shadow-[0_40px_80px_-20px_rgba(0,0,0,0.2)] overflow-hidden bg-card border-4 border-background">
      <CardHeader className="bg-primary/5 p-12 text-center flex flex-col items-center border-b border-dashed">
        <div className="h-24 w-24 bg-background rounded-[2.5rem] flex items-center justify-center shadow-xl mb-8 group-hover:scale-105 transition-transform">
          {icon}
        </div>
        <CardTitle className="text-3xl font-black italic uppercase tracking-tighter leading-none mb-4">{title}</CardTitle>
        <CardDescription className="text-base font-medium text-muted-foreground italic leading-relaxed px-2">
          "{description}"
        </CardDescription>
      </CardHeader>
      <CardContent className="p-12 space-y-4">
        <Button 
            onClick={onAllow} 
            className="w-full h-16 rounded-[1.5rem] text-lg font-black uppercase italic tracking-widest shadow-2xl shadow-primary/20 transition-all active:scale-95"
        >
          Allow Access
        </Button>
        <Button 
            variant="ghost" 
            onClick={onSkip} 
            className="w-full h-10 rounded-xl text-muted-foreground font-black uppercase tracking-[0.2em] text-[9px] opacity-40 hover:opacity-100 transition-opacity"
        >
          Not Now
        </Button>
      </CardContent>
    </Card>
  );
}
