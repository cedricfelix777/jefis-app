'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ShieldCheck, XCircle, Loader2, Home, Zap } from 'lucide-react';
import Link from 'next/link';
import { useFirebase } from '@/firebase';
import { applyActionCode } from 'firebase/auth';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';

/**
 * @fileOverview Client-side Identity Verification Node.
 * Utilizes Firebase Auth applyActionCode for secure protocol fulfillment.
 */
export function VerifyEmailClient() {
    const [status, setStatus] = useState<'loading' | 'success' | 'error' | 'invalid'>('loading');
    const { auth, firestore, user } = useFirebase() || {};
    const searchParams = useSearchParams();
    const router = useRouter();

    useEffect(() => {
        const actionCode = searchParams.get('oobCode');

        if (!actionCode) {
            setStatus('invalid');
            return;
        }

        const verifyNode = async () => {
            if (!auth || !firestore) return;

            try {
                // 1. Execute Firebase Auth Verification Protocol
                await applyActionCode(auth, actionCode);

                // 2. Synchronize Identity Node in Firestore if user is active
                if (user) {
                    const userRef = doc(firestore, 'users', user.uid);
                    await updateDoc(userRef, {
                        emailVerified: true,
                        identityStatus: 'verified',
                        verifiedAt: serverTimestamp()
                    });
                }

                setStatus('success');
            } catch (e: any) {
                console.error("Verification Sync failure:", e);
                setStatus('error');
            }
        };

        verifyNode();
    }, [searchParams, auth, firestore, user]);

    return (
        <div className="container max-w-2xl mx-auto py-24 px-4 flex flex-col items-center justify-center min-h-[70vh] animate-in fade-in duration-700">
            <Card className="w-full text-center border-none shadow-2xl rounded-[3rem] bg-gradient-to-br from-background to-primary/5 overflow-hidden">
                <CardHeader className="pt-12">
                    <div className="h-24 w-24 bg-muted rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-inner relative">
                        {status === 'loading' && <Loader2 className="h-12 w-12 text-primary animate-spin" />}
                        {status === 'success' && <ShieldCheck className="h-12 w-12 text-green-600 animate-in zoom-in" />}
                        {(status === 'error' || status === 'invalid') && <XCircle className="h-12 w-12 text-destructive animate-in zoom-in" />}
                    </div>
                    <CardTitle className="text-4xl font-black italic uppercase tracking-tighter">
                        {status === 'loading' && "Validating Identity"}
                        {status === 'success' && "Identity Verified"}
                        {status === 'error' && "Signal Lapsed"}
                        {status === 'invalid' && "Missing Signal"}
                    </CardTitle>
                </CardHeader>
                <CardContent className="pb-12 px-10 space-y-10">
                    <p className="text-lg text-muted-foreground font-medium max-w-sm mx-auto leading-relaxed italic">
                        {status === 'loading' && "Estel is verifying your coordinates via the Firebase Auth protocol... 🌿"}
                        {status === 'success' && "Congratulations! Your Jefis account is now fully verified. Your community trust score has been adjusted. ✨"}
                        {status === 'error' && "We couldn't synchronize this identity link. The code may have expired or already been used. 🚨"}
                        {status === 'invalid' && "No verification code was detected in the transmission. Please check your email link. 📡"}
                    </p>

                    <div className="flex flex-col gap-4 max-w-xs mx-auto">
                        <Button className="rounded-2xl h-14 text-lg font-black italic uppercase tracking-tighter bg-primary text-white shadow-xl shadow-primary/20 transition-all active:scale-95" asChild>
                            <Link href="/"><Home className="mr-2 h-5 w-5" /> Return to Hub</Link>
                        </Button>
                    </div>
                </CardContent>
            </Card>
            
            <div className="mt-12 flex items-center justify-center gap-2 opacity-20">
                <Zap className="h-4 w-4 text-primary" />
                <span className="text-[8px] font-black uppercase tracking-[0.4em]">Auth Action Code Protocol v1.2</span>
            </div>
        </div>
    );
}
