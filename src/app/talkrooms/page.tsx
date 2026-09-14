import React, { Suspense } from 'react';
import TalkRoomsClientView from './TalkRoomsClientView';

/**
 * @fileOverview Talk Rooms Entry point.
 * NEXT.JS 15 PROTOCOL: Converted to Server Component to optimize boot time.
 * HARDENED: Static Export Safeguard enabled to ensure the lobby is inlined during build.
 */

export const dynamic = 'force-static';
export const dynamicParams = false;

export async function generateStaticParams() {
  return [{}];
}

export default function TalkRoomsPage() {
    return (
        <Suspense fallback={
            <div className="h-screen flex flex-col items-center justify-center bg-background gap-4">
                <div className="h-10 w-10 border-4 border-orange-600 border-t-transparent rounded-full animate-spin opacity-20" />
                <p className="text-[10px] font-black uppercase tracking-[0.4em] opacity-20">Syncing Frequencies</p>
            </div>
        }>
            <TalkRoomsClientView />
        </Suspense>
    );
}
