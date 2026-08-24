'use client';

import React, { useEffect, useState } from 'react';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc, collection, getDocs, setDoc, updateDoc, serverTimestamp, limit, query } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { AdminSidebar } from '@/components/admin-sidebar';
import { Loader2, ShieldAlert, Zap, ShieldCheck, CheckCircle2, Key, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { audioManager } from '@/lib/audio-manager';

/**
 * @fileOverview Admin layout with High-Fidelity Security Gates.
 * FEATURES:
 * 1. Role-based Guard (Firestore Profile)
 * 2. Registry Check (Initial Setup)
 * 3. Master Key Authorization (Secret Password)
 */

const MASTER_KEY = "JEFIS-2025-NODE"; 

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, firestore, isUserLoading } = useFirebase() || {};
  const router = useRouter();
  const { toast } = useToast();
  
  const [authorized, setAuthorized] = useState(false);
  const [isAdminRegistryEmpty, setIsAdminRegistryEmpty] = useState(false);
  const [isPromoting, setIsPromoting] = useState(false);
  const [adminKeyInput, setAdminKeyInput] = useState("");
  const [showKeyInput, setShowKeyInput] = useState(false);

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
      // 1. Wait for services and user node to resolve
      if (!firestore || isUserLoading) return;

      // 2. Handle unauthenticated state
      if (!user) {
          setAuthorized(false);
          return;
      }

      // 3. Resolve privileged claims
      if (!isAdminDocLoading && !isUserDocLoading) {
        const isGlobalAdmin = !!adminDoc;
        const hasPrivilegedRole = userData?.role === 'admin' || userData?.role === 'moderator';

        if (isGlobalAdmin || hasPrivilegedRole) {
          setAuthorized(true);
        } else {
          // Diagnostic: Check if registry is empty (First user scenario)
          try {
            const q = query(collection(firestore, 'admins'), limit(1));
            const snap = await getDocs(q);
            if (snap.empty) {
              setIsAdminRegistryEmpty(true);
            }
          } catch (e: any) {
            // Permission errors here are expected for non-admins, silenced
            if (e.code !== 'permission-denied') {
                console.warn("Ecosystem Signal: Admin registry check throttled.");
            }
          }
          setAuthorized(false);
        }
      }
    };
    checkAuth();
  }, [user, isUserLoading, adminDoc, isAdminDocLoading, userData, isUserDocLoading, firestore]);

  const promoteIdentity = async () => {
    if (!user || !firestore || isPromoting) return;
    
    setIsPromoting(true);
    audioManager.vibrate([50, 30, 50]);
    
    try {
      await setDoc(doc(firestore, 'admins', user.uid), {
        email: user.email,
        claimedAt: serverTimestamp(),
        level: 'super-admin'
      });

      await updateDoc(doc(firestore, 'users', user.uid), {
        role: 'admin',
        updatedAt: serverTimestamp()
      });

      toast({ title: "Identity Authorized! 🌿✨", description: "Node promoted to Super Admin status." });
      setAuthorized(true);
      setIsAdminRegistryEmpty(false);
    } catch (e) {
      toast({ variant: 'destructive', title: "Signal Rejected", description: "Authorization node is currently locked." });
    } finally {
      setIsPromoting(false);
    }
  };

  const handleKeyAuth = () => {
    if (adminKeyInput.trim() === MASTER_KEY) {
        promoteIdentity();
    } else {
        audioManager.vibrate(200);
        toast({ variant: 'destructive', title: "Invalid Key", description: "This coordinate does not match our security logs." });
    }
  };

  if (isUserLoading || isAdminDocLoading || isUserDocLoading) {
    return <div className="h-screen flex items-center justify-center bg-background"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>;
  }

  if (!user || !authorized) {
    return (
      <div className="container max-w-2xl mx-auto py-24 px-4 text-center space-y-12 animate-in fade-in duration-700">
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
          <p className="text-muted-foreground font-medium max-w-sm mx-auto leading-relaxed italic">
            "Your identity node is not recognized by the Jefis Command Center."
          </p>
        </div>

        <div className="grid gap-6">
            {isAdminRegistryEmpty && (
                <Card className="rounded-[2.5rem] border-primary border-2 border-dashed bg-primary/5 p-8 space-y-6">
                    <div className="space-y-2">
                        <h3 className="text-xl font-black italic uppercase tracking-tighter text-primary flex items-center justify-center gap-2">
                            <Sparkles className="h-5 w-5" /> First-Node Detected
                        </h3>
                        <p className="text-xs text-muted-foreground font-medium italic">
                            "The Admin Registry is empty. Claim the Super Admin role for this ecosystem."
                        </p>
                    </div>
                    <Button className="w-full h-14 rounded-2xl font-black uppercase italic tracking-tighter shadow-xl bg-primary text-white gap-2 transition-all active:scale-95" onClick={promoteIdentity} disabled={isPromoting}>
                        {isPromoting ? <Loader2 className="animate-spin h-5 w-5" /> : <><CheckCircle2 className="h-5 w-5" /> Claim Admin Node</>}
                    </Button>
                </Card>
            )}

            <Card className="rounded-[2.5rem] border-none shadow-xl bg-card p-8 space-y-6">
                {!showKeyInput ? (
                    <Button variant="outline" className="w-full h-14 rounded-2xl font-black uppercase italic tracking-tighter gap-2 border-primary/20 text-primary" onClick={() => setShowKeyInput(true)}>
                        <Key className="h-5 w-5" /> Enter Master Key
                    </Button>
                ) : (
                    <div className="space-y-4 animate-in slide-in-from-top-2">
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-1">Ecosystem Master Key</Label>
                            <Input 
                                type="password" 
                                value={adminKeyInput} 
                                onChange={e => setAdminKeyInput(e.target.value)} 
                                placeholder="NODE-XXXX-XXXX" 
                                className="h-12 rounded-xl text-center font-mono font-bold tracking-widest border-primary/20 bg-muted/30"
                            />
                        </div>
                        <div className="flex gap-2">
                            <Button variant="ghost" onClick={() => setShowKeyInput(false)} className="rounded-xl h-12 uppercase text-[10px] font-black">Cancel</Button>
                            <Button className="flex-1 rounded-xl h-12 font-black uppercase italic tracking-tighter shadow-lg" onClick={handleKeyAuth}>Authorize Signal</Button>
                        </div>
                    </div>
                )}
            </Card>

            <Button variant="link" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-40 hover:opacity-100" asChild>
                <Link href="/">Return to Hub</Link>
            </Button>
        </div>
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