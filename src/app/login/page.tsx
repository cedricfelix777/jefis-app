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
import { useAuth, useUser, useFirestore, addDocumentNonBlocking, setDocumentNonBlocking } from "@/firebase";
import { GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, signInWithRedirect } from "firebase/auth";
import { doc, serverTimestamp, collection } from "firebase/firestore";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Loader2, Zap, ShieldCheck } from "lucide-react";
import Image from "next/image";

/**
 * @fileOverview Hardened Login Node.
 * Features a high-fidelity authentication fallback (Popup -> Redirect).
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

  const getIpAddress = async () => {
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      return data.ip;
    } catch {
      return 'unknown';
    }
  };

  const logActivity = async (userId: string, status: 'success' | 'failed') => {
    if (!firestore) return;
    try {
      const ip = await getIpAddress();
      await addDocumentNonBlocking(collection(firestore, 'login_activity'), {
        userId,
        status,
        ipAddress: ip,
        userAgent: typeof window !== 'undefined' ? navigator.userAgent : 'unknown',
        timestamp: serverTimestamp(),
      });
    } catch (e) {
      console.warn("Log activity node throttled due to permissions.");
    }
  };

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!auth) return;
    setIsLoading(true);
    
    try {
      const res = await signInWithEmailAndPassword(auth, email, password);
      // Set session cookie for middleware
      document.cookie = "session=true; path=/";
      await logActivity(res.user.uid, 'success');
      
      router.push("/");
      toast({ title: "Welcome back to Jefis! 🌿" });
    } catch (error: any) {
      await logActivity(email, 'failed');
      toast({ variant: 'destructive', title: "Login Failed", description: "Invalid email or password." });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async (e: React.MouseEvent) => {
    // 1. Prevent double-fire or form submission
    e.preventDefault();
    e.stopPropagation();
    
    if (!auth || !firestore) return;
    setIsLoading(true);

    const provider = new GoogleAuthProvider();
    
    // 2. High-Fidelity Fallback Logic
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      // Sync identity node using UID to satisfy security rules
      const userRef = doc(firestore, 'users', user.uid);
      setDocumentNonBlocking(userRef, {
        id: user.uid,
        displayName: user.displayName,
        email: user.email,
        profilePictureUrl: user.photoURL,
        createdAt: serverTimestamp(),
      }, { merge: true });

      document.cookie = "session=true; path=/";
      await logActivity(user.uid, 'success');
      
      router.push("/");
      toast({ title: "Successfully logged in to Jefis ✨" });
    } catch (error: any) {
      // 3. Fallback to Redirect if popup is closed or blocked
      if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/cancelled-popup-request') {
        console.warn("Ecosystem Signal: Popup blocked. Transitioning to Redirect Mode.");
        await signInWithRedirect(auth, provider);
        return;
      }
      
      console.error("Google Sign-In Error:", error);
      toast({ variant: 'destructive', title: "Authentication Failed", description: error.message });
      setIsLoading(false);
    }
  };

  if (isUserLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center p-4">
      <Card className="w-full max-w-sm rounded-[2rem] shadow-2xl border-primary/10 overflow-hidden bg-card">
        <CardHeader className="bg-primary/5 pb-8 text-center">
          <div className="relative mx-auto mb-4 h-16 w-16 block">
            <Image src="/logo.png" alt="Jefis" fill sizes="64px" className="rounded-full shadow-lg object-cover border-2 border-primary/20 bg-background" priority unoptimized />
          </div>
          <CardTitle className="text-3xl font-black italic uppercase tracking-tighter">Sign In</CardTitle>
          <CardDescription>
            Access your personalized Jefis Digital Lifestyle.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 p-8">
            <form onSubmit={handleLogin} className="grid gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="login-email">Email</Label>
                    <Input id="login-email" name="email" type="email" autoComplete="email" placeholder="name@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-xl h-11" />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="login-password">Password</Label>
                    <Input id="login-password" name="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="rounded-xl h-11" />
                </div>
                <Button className="w-full h-12 rounded-xl font-bold" type="submit" disabled={isLoading}>
                    {isLoading ? "Authenticating..." : "Sign In"}
                </Button>
            </form>
            <div className="relative my-4">
                <div className="absolute inset-0 flex items-center"><Separator /></div>
                <div className="relative flex justify-center text-xs uppercase"><span className="bg-background px-2 text-muted-foreground">Or continue with</span></div>
            </div>
            <Button variant="outline" className="w-full h-12 rounded-xl" onClick={handleGoogleSignIn} disabled={isLoading}>
                {isLoading ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : (
                  <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c1.61-3.21 2.51-7.48 2.51-11.36z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.16H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.84l3.66-2.75z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.16l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                )}
                Google
            </Button>
        </CardContent>
        <CardFooter className="bg-muted/30 p-6 flex flex-col gap-2">
            <p className="text-center text-xs text-muted-foreground">
                By signing in, you agree to our <Link href="/terms" className="underline hover:text-primary">Terms of Service</Link>.
            </p>
            <p className="text-center text-sm">
              New here? <Link href="/signup" className="underline font-bold text-primary">Create an account</Link>
            </p>
            <div className="flex items-center justify-center gap-2 mt-4 opacity-20">
                <ShieldCheck className="h-3 w-3 text-primary" />
                <span className="text-[8px] font-black uppercase tracking-[0.4em]">Secure Protocol</span>
            </div>
        </CardFooter>
      </Card>
    </div>
  );
}