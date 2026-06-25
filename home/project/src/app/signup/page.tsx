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
import { useAuth, useUser, useFirestore, setDocumentNonBlocking, addDocumentNonBlocking } from "@/firebase";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createUserWithEmailAndPassword, updateProfile, GoogleAuthProvider, signInWithPopup, signInWithRedirect } from "firebase/auth";
import { doc, serverTimestamp, collection } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { initiateAnonymousSignIn } from "@/firebase/non-blocking-login";
import { sendVerificationEmail } from "@/app/lib/email-service";
import { Loader2 } from "lucide-react";
import Image from "next/image";

const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="24px" height="24px" {...props}>
      <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z" />
      <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z" />
      <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.222,0-9.617-3.26-11.283-7.94l-6.522,5.025C9.505,39.556,16.227,44,24,44z" />
      <path fill="#1976D2" d="M43.611,20.083L43.595,20L24,20v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571l6.19,5.238C42.02,35.622,44,30.032,44,24C44,22.659,43.862,21.35,43.611,20.083z" />
    </svg>
  );

export default function SignupPage() {
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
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

  const handleSignup = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!auth || !firestore || !agreedToTerms) return;

    setIsLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await updateProfile(user, { displayName: name });

      const userDocRef = doc(firestore, 'users', user.uid);
      setDocumentNonBlocking(userDocRef, {
        id: user.uid,
        displayName: name,
        email: user.email,
        bio: bio,
        profilePictureUrl: user.photoURL,
        createdAt: serverTimestamp(),
        emailVerified: false,
        identityStatus: 'pending'
      }, {});

      const agreementRef = doc(firestore, 'userAgreements', user.uid);
      setDocumentNonBlocking(agreementRef, {
        userId: user.uid,
        termsAccepted: true,
        disclaimerAccepted: true,
        acceptedAt: serverTimestamp(),
        version: "1.0",
        ipAddress: "client-captured",
        deviceInfo: typeof window !== 'undefined' ? navigator.userAgent : "unknown"
      }, {});

      // Dispatch branded verification email
      await sendVerificationEmail(email, user.uid);

      toast({
        title: "Welcome to Jefis! 🌿",
        description: "Your account is created. Please finalize your vibe.",
      });

      router.push("/profile/edit");

    } catch (error: any) {
      console.error("Signup Error:", error);
      toast({
        variant: "destructive",
        title: "Signup Failed",
        description: error.message || "An unexpected error occurred.",
      });
    } finally {
        setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async (e: React.MouseEvent) => {
    // 1. Prevent secondary handshakes
    e.preventDefault();
    e.stopPropagation();

    if (!auth || !firestore) return;

    if (!agreedToTerms) {
        toast({
            variant: "destructive",
            title: "Agreement Required",
            description: "You must agree to the Terms and Conditions to join Jefis.",
        });
        return;
    }

    setIsLoading(true);
    const provider = new GoogleAuthProvider();

    // 2. Resilient Auth Handshake
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      const userDocRef = doc(firestore, 'users', user.uid);
      setDocumentNonBlocking(userDocRef, {
        id: user.uid,
        displayName: user.displayName,
        email: user.email,
        profilePictureUrl: user.photoURL,
        createdAt: serverTimestamp(),
        emailVerified: user.emailVerified || false,
      }, { merge: true });

      const agreementRef = doc(firestore, 'userAgreements', user.uid);
      setDocumentNonBlocking(agreementRef, {
        userId: user.uid,
        termsAccepted: true,
        disclaimerAccepted: true,
        acceptedAt: serverTimestamp(),
        version: "1.0",
        ipAddress: "client-captured",
        deviceInfo: typeof window !== 'undefined' ? navigator.userAgent : "unknown"
      }, { merge: true });

      toast({
        title: "Account Created!",
        description: "Welcome to Jefis. Let's finish your profile.",
      });

      router.push("/profile/edit");
    } catch (error: any) {
      // 3. Fallback to Redirect Node
      if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/cancelled-popup-request') {
        console.warn("Ecosystem Signal: Transitioning to Redirect Mode due to popup closure.");
        await signInWithRedirect(auth, provider);
        return;
      }
      
      console.error("Google Sign-In Error:", error);
      toast({
        variant: 'destructive',
        title: "Sign-in Failed",
        description: error.message || "An unexpected error occurred during Google sign-in.",
      });
      setIsLoading(false);
    }
  };
  
  const handleGuestSignIn = () => {
    if (!auth) return;
    initiateAnonymousSignIn(auth);
    router.push("/");
  }


  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center p-4">
      <Card className="w-full max-w-sm rounded-[2rem] shadow-2xl border-primary/10 overflow-hidden bg-card">
        <CardHeader className="bg-primary/5 pb-8 text-center">
            <div className="relative mx-auto mb-4 h-16 w-16 block">
              <Image src="/logo.png" alt="Jefis" fill sizes="64px" className="rounded-full shadow-lg object-cover border-2 border-primary/20 bg-background" priority unoptimized />
            </div>
            <CardTitle className="text-3xl font-black italic uppercase tracking-tighter leading-none">Join Jefis</CardTitle>
            <CardDescription className="font-medium mt-1">
              Create your all-in-one digital identity.
            </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 p-8">
             <Button className="w-full rounded-xl h-11 font-bold" onClick={handleGuestSignIn} variant="secondary">Explore as Guest</Button>
            <div className="relative my-2">
                <div className="absolute inset-0 flex items-center">
                    <Separator />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground font-black tracking-widest">
                    OR JOIN OFFICIAL
                    </span>
                </div>
            </div>
            <form onSubmit={handleSignup} className="grid gap-4">
                <div className="grid gap-2">
                <Label htmlFor="signup-name" className="text-xs uppercase font-black opacity-60 ml-1">Full Name</Label>
                <Input 
                    id="signup-name" 
                    name="name"
                    autoComplete="name"
                    placeholder="John Doe" 
                    required 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="rounded-xl h-11"
                />
                </div>
                <div className="grid gap-2">
                <Label htmlFor="signup-email" className="text-xs uppercase font-black opacity-60 ml-1">Email Address</Label>
                <Input 
                    id="signup-email" 
                    name="email"
                    type="email" 
                    autoComplete="email"
                    placeholder="m@example.com" 
                    required 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="rounded-xl h-11"
                />
                </div>
                <div className="grid gap-2">
                <Label htmlFor="signup-password" className="text-xs uppercase font-black opacity-60 ml-1">Password</Label>
                <Input 
                    id="signup-password" 
                    name="password"
                    type="password" 
                    autoComplete="new-password"
                    required 
                    minLength={4}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="rounded-xl h-11"
                />
                </div>
                <div className="grid gap-2">
                <Label htmlFor="signup-bio" className="text-xs uppercase font-black opacity-60 ml-1">Bio / Story</Label>
                <Textarea 
                    id="signup-bio" 
                    name="bio"
                    placeholder="Tell the community about your vibe..."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="rounded-xl min-h-[80px]"
                />
                </div>
                <div className="flex items-center space-x-2 bg-muted/40 p-3 rounded-xl">
                    <Checkbox id="terms" checked={agreedToTerms} onCheckedChange={(checked) => setAgreedToTerms(checked as boolean)} />
                    <label
                        htmlFor="terms"
                        className="text-xs font-bold leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                        I agree to the{' '}
                        <Link href="/terms" className="underline text-primary" target="_blank">
                        Terms and Conditions
                        </Link>
                    </label>
                </div>
                <Button className="w-full h-12 rounded-xl font-black uppercase tracking-tighter shadow-lg" type="submit" disabled={!agreedToTerms || isLoading}>
                    {isLoading ? <Loader2 className="animate-spin h-5 w-5" /> : "Start My Jefis Journey"}
                </Button>
            </form>
            <div className="relative mt-2">
                <div className="absolute inset-0 flex items-center"><Separator /></div>
                <div className="relative flex justify-center text-[10px] font-black uppercase tracking-widest"><span className="bg-background px-2 text-muted-foreground">Social Sync</span></div>
            </div>
            <Button variant="outline" className="w-full h-11 rounded-xl gap-2" onClick={handleGoogleSignIn} disabled={!agreedToTerms || isLoading}>
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <GoogleIcon className="h-4 w-4" />}
                Google Account
            </Button>
        </CardContent>
        <CardFooter className="bg-muted/30 p-6">
            <div className="text-center text-sm w-full font-medium">
              Already have an account?{" "}
              <Link href="/login" className="underline font-black text-primary italic">
                Sign in here
              </Link>
            </div>
        </CardFooter>
      </Card>
    </div>
  );
}
