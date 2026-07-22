'use client';

import React, { useEffect, useState } from 'react';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc, collection, getDocs, setDoc, updateDoc, serverTimestamp, limit, query } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { AdminSidebar } from '@/components/admin-sidebar';
import { Loader2, ShieldAlert, Zap, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { audioManager } from '@/lib/audio-manager';

/**
 * @fileOverview Admin layout with high-fidelity security guard.
 * Features an "Initial Setup Bypass" to allow the first user to claim the Admin node.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, firestore, isUserLoading } = useFirebase();
  const router = useRouter();
  const { toast } = useToast();
  
  const [authorized, setAuthorized] = useState(false);
  const [isAdminRegistryEmpty, setIsAdminRegistryEmpty] = useState(false);
  const [isPromoting, setIsPromoting] = useState(false);

  const adminRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'admins', user.uid);
  }, [user, firestore]);

  const userDocRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'users', user.uid);
  }, [user, firestore]);

  const { data: adminDoc, isLoading: isAdminDocLoading } = useDoc(adminRef);
  const { data: userData, isLoading: isUserDocLoading } = useDoc(userDocRef);

  useEffect(() => {
    const checkAuth = async () => {
      if (!isUserLoading && !isAdminDocLoading && !isUserDocLoading) {
        // 1. Standard Check: admins collection or role field
        const isGlobalAdmin = !!adminDoc;
        const hasPrivilegedRole = userData?.role === 'admin' || userData?.role === 'moderator';

        if (isGlobalAdmin || hasPrivilegedRole) {
          setAuthorized(true);
        } else {
          // 2. Initial Setup Bypass: Check if admins collection is empty
          if (firestore) {
            try {
              const q = query(collection(firestore, 'admins'), limit(1));
              const snap = await getDocs(q);
              if (snap.empty) {
                setIsAdminRegistryEmpty(true);
              }
            } catch (e) {
              console.warn("Permission check node busy.");
            }
          }
          setAuthorized(false);
        }
      }
    };
    checkAuth();
  }, [user, isUserLoading, adminDoc, isAdminDocLoading, userData, isUserDocLoading, firestore]);

  const handleClaimAdmin = async () => {
    if (!user || !firestore || isPromoting) return;
    
    setIsPromoting(true);
    audioManager.vibrate([50, 30, 50]);
    
    try {
      // Establish Admin Node
      await setDoc(doc(firestore, 'admins', user.uid), {
        email: user.email,
        claimedAt: serverTimestamp(),
        level: 'super-admin'
      });

      // Update User Identity Node
      await updateDoc(doc(firestore, 'users', user.uid), {
        role: 'admin',
        updatedAt: serverTimestamp()
      });

      toast({ 
        title: "Ecosystem Initialized! 🌿✨", 
        description: "Your identity has been promoted to Admin." 
      });
      
      setAuthorized(true);
      setIsAdminRegistryEmpty(false);
    } catch (e) {
      toast({ variant: 'destructive', title: "Authorization Failed" });
    } finally {
      setIsPromoting(false);
    }
  };

  if (isUserLoading || isAdminDocLoading || isUserDocLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || !authorized) {
    return (
      <div className="container max-w-2xl mx-auto py-32 px-4 text-center space-y-12 animate-in fade-in duration-700">
        <div className="relative inline-block">
            <div className="h-24 w-24 bg-red-100 rounded-[2.5rem] flex items-center justify-center mx-auto shadow-inner border-4 border-white">
                <ShieldAlert className="h-12 w-12 text-red-600" />
            </div>
            <div className="absolute -top-2 -right-2 bg-primary p-2 rounded-xl shadow-lg">
                <Zap className="h-4 w-4 text-white fill-current" />
            </div>
        </div>

        <div className="space-y-4">
          <h1 className="text-5xl font-black italic uppercase tracking-tighter text-red-600 leading-none">Access Restricted</h1>
          <p className="text-muted-foreground font-medium max-w-sm mx-auto leading-relaxed">
            This sector is reserved for Jefis Ecosystem Administrators. Your current identity node does not have the required permissions.
          </p>
        </div>

        {isAdminRegistryEmpty ? (
            <Card className="rounded-[2.5rem] border-primary border-2 border-dashed bg-primary/5 p-8 space-y-6">
                <div className="space-y-2">
                    <h3 className="text-xl font-black italic uppercase tracking-tighter text-primary flex items-center justify-center gap-2">
                        <Sparkles className="h-5 w-5" /> Initial Setup Detected
                    </h3>
                    <p className="text-xs text-muted-foreground font-medium italic">
                        "The Admin Registry is currently empty. As the first authorized user to arrive at this coordinate, you can claim the Super Admin role."
                    </p>
                </div>
                <Button 
                    className="w-full h-14 rounded-2xl font-black uppercase italic tracking-widest shadow-xl bg-primary text-white gap-2 transition-all active:scale-95" 
                    onClick={handleClaimAdmin}
                    disabled={isPromoting}
                >
                    {isPromoting ? <Loader2 className="animate-spin h-5 w-5" /> : <><CheckCircle2 className="h-5 w-5" /> Authorize My Identity</>}
                </Button>
            </Card>
        ) : (
            <div className="flex flex-col gap-4">
                <Button className="rounded-2xl h-14 px-10 font-black uppercase italic tracking-widest shadow-xl" asChild>
                    <Link href="/">Return to Hub</Link>
                </Button>
                <div className="flex items-center justify-center gap-2 opacity-20">
                    <ShieldCheck className="h-3 w-3" />
                    <span className="text-[8px] font-black uppercase tracking-widest">Protocol V2.5 Active</span>
                </div>
            </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] -mt-40 bg-muted/20">
      <AdminSidebar />
      <main className="flex-1 overflow-y-auto p-8 pb-32">
        {children}
      </main>
    </div>
  );
}
