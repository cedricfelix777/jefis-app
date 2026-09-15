'use client';

import React, { Suspense } from 'react';
import { VerifyEmailClient } from './VerifyEmailClient';
import { Loader2 } from 'lucide-react';

/**
 * @fileOverview Static Entry Node for Identity Verification.
 * Supports Next.js output: 'export' by handling all logic on the client.
 */
export default function VerifyEmailPage() {
    return (
        <Suspense fallback={
            <div className="h-screen flex flex-col items-center justify-center bg-background">
                <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
                <p className="text-[10px] font-black uppercase tracking-[0.4em] mt-4 opacity-40">Syncing Identity Node</p>
            </div>
        }>
            <VerifyEmailClient />
        </Suspense>
    );
}
