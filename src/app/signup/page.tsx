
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
import { useAuth, useFirestore, setDocumentNonBlocking } from "@/firebase";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createUserWithEmailAndPassword, updateProfile, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { doc, serverTimestamp } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { initiateAnonymousSignIn } from "@/firebase/non-blocking-login";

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


  const handleSignup = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!auth || !firestore || !agreedToTerms) return;

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Update Firebase Auth profile
      await updateProfile(user, { displayName: name });

      // Create user document in Firestore
      const userDocRef = doc(firestore, 'users', user.uid);
      setDocumentNonBlocking(userDocRef, {
        id: user.uid,
        displayName: name,
        email: user.email,
        bio: bio,
        profilePictureUrl: user.photoURL,
        createdAt: serverTimestamp(),
      }, {});

      // Record User Agreement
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

      toast({
        title: "Welcome to Jefis!",
        description: "Let's complete your profile within our ecosystem.",
      });

      router.push("/onboarding");

    } catch (error: any) {
      console.error("Signup Error:", error);
      toast({
        variant: "destructive",
        title: "Signup Failed",
        description: error.message || "An unexpected error occurred.",
      });
    }
  };

  const handleGoogleSignIn = async () => {
    if (!auth || !firestore) return;

    if (!agreedToTerms) {
        toast({
            variant: "destructive",
            title: "Agreement Required",
            description: "You must agree to the Terms and Conditions to join Jefis.",
        });
        return;
    }

    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      // Create user document in Firestore (merge to be safe)
      const userDocRef = doc(firestore, 'users', user.uid);
      setDocumentNonBlocking(userDocRef, {
        id: user.uid,
        displayName: user.displayName,
        email: user.email,
        profilePictureUrl: user.photoURL,
        createdAt: serverTimestamp(),
      }, { merge: true });

      // Record User Agreement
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
        description: "Welcome to the Jefis lifestyle.",
      });

      router.push("/onboarding");
    } catch (error: any) {
      console.error("Google Sign-In Error:", error);
       toast({
        variant: "destructive",
        title: "Sign-in Failed",
        description: error.message || "An unexpected error occurred during Google sign-in.",
      });
    }
  };
  
  const handleGuestSignIn = () => {
    if (!auth) return;
    initiateAnonymousSignIn(auth);
    router.push("/");
  }


  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
            <CardTitle className="text-2xl font-headline">Join Jefis</CardTitle>
            <CardDescription>
              Create your all-in-one digital identity.
            </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
             <Button className="w-full" onClick={handleGuestSignIn} variant="secondary">Explore as Guest</Button>
            <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <Separator />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">
                    Or create an account
                    </span>
                </div>
            </div>
            <form onSubmit={handleSignup} className="grid gap-4">
                <div className="grid gap-2">
                <Label htmlFor="name">Name</Label>
                <Input 
                    id="name" 
                    placeholder="John Doe" 
                    required 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
                </div>
                <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input 
                    id="email" 
                    type="email" 
                    placeholder="m@example.com" 
                    required 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                </div>
                <div className="grid gap-2">
                <Label htmlFor="password">Password</Label>
                <Input 
                    id="password" 
                    type="password" 
                    required 
                    minLength={4}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />
                </div>
                <div className="grid gap-2">
                <Label htmlFor="bio">Bio / Story</Label>
                <Textarea 
                    id="bio" 
                    placeholder="Tell the community about your vibe..."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                />
                </div>
                <div className="flex items-center space-x-2">
                    <Checkbox id="terms" checked={agreedToTerms} onCheckedChange={(checked) => setAgreedToTerms(checked as boolean)} />
                    <label
                        htmlFor="terms"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                        I agree to the{' '}
                        <Link href="/terms" className="underline text-primary" target="_blank">
                        Terms and Conditions
                        </Link>
                    </label>
                </div>
                <Button className="w-full" type="submit" disabled={!agreedToTerms}>Start My Jefis Journey</Button>
            </form>
        </CardContent>
         <div className="relative mb-6 px-6">
            <div className="absolute inset-0 flex items-center">
                <Separator />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                Or
                </span>
            </div>
        </div>
        <CardFooter className="flex flex-col gap-4">
             <Button variant="outline" className="w-full" onClick={handleGoogleSignIn}>
                <GoogleIcon className="mr-2 h-4 w-4" />
                Sign up with Google
            </Button>
            <div className="text-center text-sm">
              Already have an account?{" "}
              <Link href="/login" className="underline">
                Sign in
              </Link>
            </div>
        </CardFooter>
      </Card>
    </div>
  );
}
