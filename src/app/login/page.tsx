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
import { GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword } from "firebase/auth";
import { doc, serverTimestamp } from "firebase/firestore";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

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
      // Set a dummy cookie for the middleware prototype
      document.cookie = "session=true; path=/";
      router.push("/");
      toast({ title: "Welcome back to the Jefis ecosystem! 🌿" });
    } catch (error: any) {
      toast({ variant: 'destructive', title: "Login Failed", description: "Invalid email or password." });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (!auth || !firestore) return;
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      const userDocRef = doc(firestore, 'users', user.uid);
      await setDocumentNonBlocking(userDocRef, {
        id: user.uid,
        displayName: user.displayName,
        email: user.email,
        profilePictureUrl: user.photoURL,
        createdAt: serverTimestamp(),
      }, { merge: true });

      document.cookie = "session=true; path=/";
      router.push("/");
      toast({ title: "Successfully logged in to Jefis ✨" });
    } catch (error) {
      console.error("Google Sign-In Error:", error);
    }
  };

  if (isUserLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center p-4">
      <Card className="w-full max-w-sm rounded-[2rem] shadow-2xl border-primary/10 overflow-hidden">
        <CardHeader className="bg-primary/5 pb-8">
          <CardTitle className="text-3xl font-black italic uppercase tracking-tighter">Sign In</CardTitle>
          <CardDescription>
            Access your personalized Jefis Digital Lifestyle.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 p-8">
            <form onSubmit={handleLogin} className="grid gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" placeholder="name@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-xl h-11" />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="password">Password</Label>
                    <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="rounded-xl h-11" />
                </div>
                <Button className="w-full h-12 rounded-xl font-bold" type="submit" disabled={isLoading}>
                    {isLoading ? "Authenticating..." : "Sign In"}
                </Button>
            </form>
            <div className="relative my-4">
                <div className="absolute inset-0 flex items-center"><Separator /></div>
                <div className="relative flex justify-center text-xs uppercase"><span className="bg-background px-2 text-muted-foreground">Or continue with</span></div>
            </div>
            <Button variant="outline" className="w-full h-12 rounded-xl" onClick={handleGoogleSignIn}>
                <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c1.61-3.21 2.51-7.48 2.51-11.36z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.16H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.84l3.66-2.75z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.16l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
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
        </CardFooter>
      </Card>
    </div>
  );
}

function Loader2({ className }: any) {
    return <svg className={cn("animate-spin h-8 w-8 text-primary", className)} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
}
