import React, { Suspense } from 'react';
import { VerifyEmailClient } from './VerifyEmailClient';

/**
 * @fileOverview Identity Verification Node (Server Entry).
 */

export async function generateStaticParams() {
    return [{ userId: 'pending' }];
}

export default async function VerifyEmailPage({ params }: { params: Promise<{ userId: string }> }) {
    const { userId } = await params;
    
    return (
        <Suspense fallback={<div className="h-screen flex items-center justify-center bg-background"><div className="h-8 w-8 animate-spin border-4 border-primary border-t-transparent rounded-full" /></div>}>
            <VerifyEmailClient userId={userId} />
        </Suspense>
    );
}