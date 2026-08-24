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
import { GoogleAuthProvider, signInWithPopup, createUserWithEmailAndPassword, updateProfile, signInAnonymously } from "firebase/auth";
import { doc, serverTimestamp } from "firebase/firestore";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Loader2, Sparkles, ShieldCheck, Zap } from "lucide-react";
import Image from "next/image";
import { audioManager } from "@/lib/audio-manager";

/**
 * @fileOverview Jefis Signup Node.
 * Strictly enforces 48px radii and 999px button pills.
 * Optimized for rapid identity establishment.
 */

export default function SignupPage() {
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSignup = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!auth || !firestore || !agreedToTerms) return;

    setIsLoading(true);
    audioManager.vibrate(50);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await updateProfile(user, { displayName: name });

      // Establish Primary Identity Node
      const userDocRef = doc(firestore, 'users', user.uid);
      setDocumentNonBlocking(userDocRef, {
        id: user.uid,
        displayName: name,
        email: user.email,
        createdAt: serverTimestamp(),
        role: 'user',
        status: 'active'
      }, {});

      document.cookie = "session=true; path=/";
      toast({ title: "Identity Established! 🌿", description: "Let's personalize your vibe." });
      router.push("/onboarding");
    } catch (error: any) {
      toast({ variant: "destructive", title: "Signup Failed", description: error.message });
    } finally {
        setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (!auth || !firestore || !agreedToTerms) {
        if (!agreedToTerms) toast({ variant: "destructive", title: "Compliance Required" });
        return;
    }
    setIsLoading(true);
    audioManager.vibrate(50);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      await setDocumentNonBlocking(doc(firestore, 'users', user.uid), {
        id: user.uid,
        displayName: user.displayName,
        email: user.email,
        profilePictureUrl: user.photoURL,
        createdAt: serverTimestamp(),
        role: 'user',
        status: 'active'
      }, { merge: true });

      document.cookie = "session=true; path=/";
      toast({ title: "Account Synced! ✨" });
      router.push("/onboarding");
    } catch (error) {
       toast({ variant: "destructive", title: "Handshake Failed" });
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
      router.push("/");
    } catch (error) {
      toast({ variant: 'destructive', title: "Handshake Failed" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center p-4 bg-background relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-primary/5 blur-[120px] rounded-full pointer-events-none" />
      
      <Card className="w-full max-w-sm rounded-[3rem] shadow-2xl border-primary/5 overflow-hidden bg-card/80 backdrop-blur-xl relative z-10">
        <CardHeader className="bg-primary/5 pb-8 text-center border-b border-dashed">
            <div className="relative mx-auto mb-6 h-20 w-20 block">
              <Image src="/logo.png" alt="Jefis" fill sizes="80px" className="rounded-[1.5rem] shadow-xl object-cover border-2 border-primary/20 bg-background" priority unoptimized />
            </div>
            <CardTitle className="text-4xl font-black italic uppercase tracking-tighter">Join Jefis</CardTitle>
            <CardDescription className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-60">Register New Ecosystem Node</CardDescription>
        </CardHeader>
        
        <CardContent className="grid gap-6 p-8">
            <Button variant="secondary" className="w-full h-12 rounded-full font-black uppercase italic tracking-widest gap-2" onClick={handleGuestSignIn} disabled={isLoading}>
                <Zap className="h-4 w-4" /> Explore as Guest
            </Button>

            <div className="relative my-2">
                <div className="absolute inset-0 flex items-center"><Separator /></div>
                <div className="relative flex justify-center text-[8px] font-black uppercase tracking-[0.5em]"><span className="bg-card px-3 text-muted-foreground/40">OR REGISTER</span></div>
            </div>

            <form onSubmit={handleSignup} className="grid gap-5">
                <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase ml-1 opacity-40">Identity Name</Label>
                    <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" required className="rounded-full h-12 bg-muted/30 border-none shadow-inner font-bold" />
                </div>
                <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase ml-1 opacity-40">Email Coordinate</Label>
                    <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@jefis.app" required className="rounded-full h-12 bg-muted/30 border-none shadow-inner font-bold" />
                </div>
                <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase ml-1 opacity-40">Access Key</Label>
                    <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} className="rounded-full h-12 bg-muted/30 border-none shadow-inner font-bold" />
                </div>

                <div className="flex items-center space-x-3 bg-muted/40 p-4 rounded-2xl border border-transparent">
                    <Checkbox id="terms" checked={agreedToTerms} onCheckedChange={(v) => setAgreedToTerms(!!v)} className="h-6 w-6 rounded-lg" />
                    <Label htmlFor="terms" className="text-[10px] font-bold leading-tight cursor-pointer">
                        I agree to the <span className="text-primary italic">Protocol Terms</span> & <span className="text-primary italic">Safety Disclaimer</span>.
                    </Label>
                </div>

                <Button className="w-full h-14 rounded-full font-black uppercase italic tracking-widest shadow-xl shadow-primary/20 bg-primary text-white" type="submit" disabled={!agreedToTerms || isLoading}>
                    {isLoading ? <Loader2 className="animate-spin h-5 w-5" /> : "Deploy Identity"}
                </Button>
            </form>

            <div className="relative my-2">
                <div className="absolute inset-0 flex items-center"><Separator /></div>
                <div className="relative flex justify-center text-[8px] font-black uppercase tracking-[0.5em]"><span className="bg-card px-3 text-muted-foreground/40">OR SYNC</span></div>
            </div>

            <Button variant="outline" className="w-full h-12 rounded-full font-black uppercase text-[10px] border-primary/20 text-primary gap-2" onClick={handleGoogleSignIn} disabled={isLoading}>
                <Sparkles className="h-3.5 w-3.5" /> Google Account
            </Button>
        </CardContent>
        
        <CardFooter className="bg-muted/10 p-6 border-t border-dashed">
            <p className="text-center text-xs font-medium w-full">
              Already have an ID? <Link href="/login" className="font-black text-primary italic uppercase tracking-tighter hover:underline">Sign In here</Link>
            </p>
        </CardFooter>
      </Card>
      
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-2 opacity-20">
          <ShieldCheck className="h-4 w-4 text-primary" />
          <span className="text-[8px] font-black uppercase tracking-[0.4em]">Authenticated Node v2.5</span>
      </div>
    </div>
  );
}
