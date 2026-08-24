"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth, useUser, useFirestore, setDocumentNonBlocking } from "@/firebase";
import { GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, signInAnonymously } from "firebase/auth";
import { doc, serverTimestamp } from "firebase/firestore";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Loader2, Zap, ShieldCheck, Sparkles } from "lucide-react";
import Image from "next/image";
import { audioManager } from "@/lib/audio-manager";

/**
 * @fileOverview Hardened Jefis Login Node.
 * Strictly enforces 48px radii and 999px button pills.
 * Features: Email, Google, and Anonymous Guest access.
 */

export default function LoginPage() {
  const auth = useAuth();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!auth) return;
    setIsLoading(true);
    audioManager.vibrate(30);
    
    try {
      await signInWithEmailAndPassword(auth, email, password);
      document.cookie = "session=true; path=/";
      router.push("/");
      toast({ title: "Welcome back to Jefis! 🌿" });
    } catch (error: any) {
      toast({ variant: 'destructive', title: "Login Failed", description: "Invalid credentials." });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (!auth || !firestore) return;
    setIsLoading(true);
    audioManager.vibrate(50);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      
      const userRef = doc(firestore, 'users', result.user.uid);
      setDocumentNonBlocking(userRef, {
        id: result.user.uid,
        displayName: result.user.displayName,
        email: result.user.email,
        profilePictureUrl: result.user.photoURL,
        createdAt: serverTimestamp(),
      }, { merge: true });

      document.cookie = "session=true; path=/";
      router.push("/");
    } catch (error) {
      console.error("Auth Sync Failure:", error);
      toast({ variant: 'destructive', title: "Auth Sync Failure" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGuestSignIn = async () => {
    if (!auth) return;
    setIsLoading(true);
    audioManager.vibrate(20);
    try {
      await signInAnonymously(auth);
      document.cookie = "session=true; path=/";
      toast({ title: "Guest Mode Active 🌿", description: "Limited access node established." });
      router.push("/onboarding"); // Force guests into the compliance wizard
    } catch (error) {
      toast({ variant: 'destructive', title: "Handshake Failed" });
    } finally {
      setIsLoading(false);
    }
  };

  if (isUserLoading) return <div className="h-screen flex items-center justify-center bg-background"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center p-4 bg-background relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-primary/5 blur-[120px] rounded-full pointer-events-none" />
      
      <Card className="w-full max-w-sm rounded-[3rem] shadow-2xl border-primary/5 overflow-hidden bg-card/80 backdrop-blur-xl relative z-10">
        <CardHeader className="bg-primary/5 pb-8 text-center border-b border-dashed">
          <div className="relative mx-auto mb-6 h-20 w-20 block">
            <Image src="/logo.png" alt="Jefis" fill sizes="80px" className="rounded-[1.5rem] shadow-xl object-cover border-2 border-primary/20 bg-background" priority unoptimized />
          </div>
          <CardTitle className="text-4xl font-black italic uppercase tracking-tighter">Sign In</CardTitle>
          <CardDescription className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-60">Ecosystem Access Node</CardDescription>
        </CardHeader>

        <CardContent className="grid gap-6 p-8">
            <Button variant="secondary" className="w-full h-12 rounded-full font-black uppercase italic tracking-widest gap-2" onClick={handleGuestSignIn} disabled={isLoading}>
                <Zap className="h-4 w-4" /> Explore as Guest
            </Button>

            <div className="relative my-2">
                <div className="absolute inset-0 flex items-center"><Separator /></div>
                <div className="relative flex justify-center text-[8px] font-black uppercase tracking-[0.5em]"><span className="bg-card px-3 text-muted-foreground/40">OR OFFICIAL</span></div>
            </div>

            <form onSubmit={handleLogin} className="grid gap-5">
                <div className="space-y-2">
                    <Label htmlFor="login-email" className="text-[10px] font-black uppercase ml-1 opacity-40">Email Coordinates</Label>
                    <Input id="login-email" type="email" placeholder="name@jefis.app" required value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-full h-12 bg-muted/30 border-none shadow-inner font-bold" />
                </div>
                <div className="space-y-2">
                    <div className="flex justify-between items-center px-1">
                        <Label htmlFor="login-password" title="Forgot Password?" className="text-[10px] font-black uppercase opacity-40">Access Key</Label>
                        <span className="text-[9px] font-black text-primary uppercase italic cursor-pointer">Forgot?</span>
                    </div>
                    <Input id="login-password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="rounded-full h-12 bg-muted/30 border-none shadow-inner font-bold" />
                </div>
                <Button className="w-full h-14 rounded-full font-black uppercase italic tracking-widest bg-primary text-white shadow-xl shadow-primary/20 transition-all active:scale-95" type="submit" disabled={isLoading}>
                    {isLoading ? <Loader2 className="animate-spin h-5 w-5" /> : "Verify Identity"}
                </Button>
            </form>
            
            <div className="relative my-2">
                <div className="absolute inset-0 flex items-center"><Separator /></div>
                <div className="relative flex justify-center text-[8px] font-black uppercase tracking-[0.5em]"><span className="bg-card px-3 text-muted-foreground/40">Connect via Pulse</span></div>
            </div>

            <Button variant="outline" className="w-full h-12 rounded-full font-black uppercase text-[10px] border-primary/20 text-primary gap-2" onClick={handleGoogleSignIn} disabled={isLoading}>
                <Sparkles className="h-3.5 w-3.5" /> Google Account
            </Button>
        </CardContent>

        <CardFooter className="bg-muted/10 p-6 border-t border-dashed">
            <p className="text-center text-xs font-medium w-full">
              New to the ecosystem? <Link href="/signup" className="font-black text-primary italic uppercase tracking-tighter hover:underline">Register Node</Link>
            </p>
        </CardFooter>
      </Card>
      
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-2 opacity-20">
          <ShieldCheck className="h-4 w-4 text-primary" />
          <span className="text-[8px] font-black uppercase tracking-[0.4em]">Secure Vault Protocol v2.5</span>
      </div>
    </div>
  );
}
