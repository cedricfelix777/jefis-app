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
import { useAuth, useUser, useFirestore, addDocumentNonBlocking } from "@/firebase";
import { GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, signInAnonymously } from "firebase/auth";
import { doc, serverTimestamp, collection } from "firebase/firestore";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Loader2, UserSecret } from "lucide-react";
import Image from "next/image";

/**
 * @fileOverview Hardened Login Node.
 * Features: Email, Google, and Anonymous (Guest) authentication.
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
    
    try {
      await signInWithEmailAndPassword(auth, email, password);
      document.cookie = "session=true; path=/";
      router.push("/");
      toast({ title: "Welcome back! 🌿" });
    } catch (error: any) {
      toast({ variant: 'destructive', title: "Login Failed", description: "Invalid email or password." });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (!auth || !firestore) return;
    setIsLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      await addDocumentNonBlocking(collection(firestore, 'users'), {
        id: result.user.uid,
        displayName: result.user.displayName,
        email: result.user.email,
        profilePictureUrl: result.user.photoURL,
        createdAt: serverTimestamp(),
      });
      document.cookie = "session=true; path=/";
      router.push("/");
    } catch (error) {
      toast({ variant: 'destructive', title: "Sync Error" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGuestSignIn = async () => {
    if (!auth) return;
    setIsLoading(true);
    try {
      await signInAnonymously(auth);
      document.cookie = "session=true; path=/";
      toast({ title: "Guest Signal Active 🌿", description: "Limited access node established." });
      router.push("/");
    } catch (error) {
      toast({ variant: 'destructive', title: "Handshake Failed" });
    } finally {
      setIsLoading(false);
    }
  };

  if (isUserLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center p-4">
      <Card className="w-full max-w-sm rounded-[2rem] shadow-2xl border-primary/10 overflow-hidden bg-card">
        <CardHeader className="bg-primary/5 pb-8 text-center">
          <div className="relative mx-auto mb-4 h-16 w-16 block">
            <Image src="/logo.png" alt="Jefis" fill sizes="64px" className="rounded-full shadow-lg object-cover border-2 border-primary/20 bg-background" priority unoptimized />
          </div>
          <CardTitle className="text-3xl font-black italic uppercase tracking-tighter">Sign In</CardTitle>
          <CardDescription>Coordinate your ecosystem identity.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 p-8">
            <form onSubmit={handleLogin} className="grid gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="login-email">Email</Label>
                    <Input id="login-email" type="email" placeholder="name@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-xl h-11" />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="login-password">Password</Label>
                    <Input id="login-password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="rounded-xl h-11" />
                </div>
                <Button className="w-full h-12 rounded-xl font-bold" type="submit" disabled={isLoading}>
                    {isLoading ? <Loader2 className="animate-spin h-4 w-4" /> : "Sign In"}
                </Button>
            </form>
            
            <Button variant="outline" className="w-full h-12 rounded-xl border-dashed" onClick={handleGuestSignIn} disabled={isLoading}>
                 Explore as Guest
            </Button>

            <div className="relative my-4">
                <div className="absolute inset-0 flex items-center"><Separator /></div>
                <div className="relative flex justify-center text-xs uppercase"><span className="bg-background px-2 text-muted-foreground font-black">OR</span></div>
            </div>

            <Button variant="outline" className="w-full h-12 rounded-xl" onClick={handleGoogleSignIn} disabled={isLoading}>
                Google Account
            </Button>
        </CardContent>
        <CardFooter className="bg-muted/30 p-6 flex flex-col gap-2">
            <p className="text-center text-sm">
              New here? <Link href="/signup" className="underline font-bold text-primary">Create an account</Link>
            </p>
        </CardFooter>
      </Card>
    </div>
  );
}
