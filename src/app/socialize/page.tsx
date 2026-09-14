import React, { Suspense } from 'react';
import SocializeClientView from './SocializeClientView';

/**
 * @fileOverview High-Fidelity Social Hub Entry Node.
 * NEXT.JS 15 PROTOCOL: Refactored to a Server Component to eliminate 
 * search-params bailout and improve compilation velocity.
 */

export const dynamic = 'force-static';
export const dynamicParams = false;

export async function generateStaticParams() {
  return [{}];
}

export default function SocializePage() {
    return (
        <Suspense fallback={
            <div className="h-screen flex flex-col items-center justify-center bg-background gap-4">
                <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin opacity-20" />
                <p className="text-[10px] font-black uppercase tracking-[0.4em] opacity-20">Syncing Community Node</p>
            </div>
        }>
            <SocializeClientView />
        </Suspense>
    );
}
