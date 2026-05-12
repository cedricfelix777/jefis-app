
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ShieldCheck, XCircle, Loader2, Sparkles, Home } from 'lucide-react';
import Link from 'next/link';

/**
 * @fileOverview Landing page for the email verification link.
 * Automatically initiates validation via the Jefis Admin API.
 */

export default function VerifyEmailPage({ params }: { params: Promise<{ userId: string }> }) {
    const { userId } = React.use(params);
    const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
    const router = useRouter();

    useEffect(() => {
        const verify = async () => {
            try {
                const response = await fetch(`/api/verify-email/${userId}`);
                const data = await response.json();
                if (data.success) {
                    setStatus('success');
                } else {
                    setStatus('error');
                }
            } catch (e) {
                setStatus('error');
            }
        };
        verify();
    }, [userId]);

    return (
        <div className="container max-w-2xl mx-auto py-24 px-4 flex flex-col items-center justify-center min-h-[70vh]">
            <Card className="w-full text-center border-none shadow-2xl rounded-[3rem] bg-gradient-to-br from-background to-primary/5 overflow-hidden">
                <CardHeader className="pt-12">
                    <div className="h-24 w-24 bg-muted rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-inner relative">
                        {status === 'loading' && <Loader2 className="h-12 w-12 text-primary animate-spin" />}
                        {status === 'success' && <ShieldCheck className="h-12 w-12 text-green-600 animate-in zoom-in" />}
                        {status === 'error' && <XCircle className="h-12 w-12 text-destructive animate-in zoom-in" />}
                        {status === 'success' && <Sparkles className="absolute -top-2 -right-2 h-8 w-8 text-yellow-500 animate-pulse" />}
                    </div>
                    <CardTitle className="text-4xl font-black italic uppercase tracking-tighter">
                        {status === 'loading' && "Validating Identity"}
                        {status === 'success' && "Identity Verified"}
                        {status === 'error' && "Link Expired"}
                    </CardTitle>
                </CardHeader>
                <CardContent className="pb-12 px-10 space-y-10">
                    <p className="text-lg text-muted-foreground font-medium max-w-sm mx-auto leading-relaxed italic">
                        {status === 'loading' && "Estel is verifying your coordinates in the Jefis Ecosystem archives... 🌿"}
                        {status === 'success' && "Congratulations! Your Jefis account is now fully verified. You can now engage in trade, socializing, and high-performance gaming. ✨"}
                        {status === 'error' && "We couldn't verify this identity link. It may have expired or was already used. Please request a new link from your dashboard. 🚨"}
                    </p>

                    <div className="flex flex-col gap-4 max-w-xs mx-auto">
                        <Button className="rounded-2xl h-14 text-lg font-black italic uppercase tracking-tighter bg-primary shadow-xl shadow-primary/20" asChild>
                            <Link href="/"><Home className="mr-2 h-5 w-5" /> Ecosystem Hub</Link>
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
